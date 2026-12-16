import Link from "next/link";
import { requireBusinessSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import { SupabaseNotConfigured } from "@/components/SupabaseNotConfigured";
import { computeDashboardMetrics } from "@/lib/analytics/metrics";
import { OverviewCharts } from "@/components/overview/OverviewCharts";
import type { Reply, Review } from "@/types/database";

export default async function OverviewPage() {
  const session = await requireBusinessSession();
  if (!session.configured) {
    return <SupabaseNotConfigured />;
  }

  const supabase = await createClient();
  const [{ data: reviews }, { data: replies }] = await Promise.all([
    supabase
      .from("reviews")
      .select("*")
      .eq("business_id", session.business.id)
      .order("created_at", { ascending: false })
      .returns<Review[]>(),
    supabase
      .from("replies")
      .select("*")
      .eq("business_id", session.business.id)
      .returns<Reply[]>(),
  ]);

  const allReviews = reviews ?? [];
  const allReplies = replies ?? [];
  const metrics = computeDashboardMetrics(allReviews, allReplies);
  const posSlice = metrics.sentimentSplit.find((s) => s.sentiment === "positive");
  const negSlice = metrics.sentimentSplit.find((s) => s.sentiment === "negative");

  return (
    <AppShell
      businessName={session.business.name}
      isDemo={session.business.is_demo}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
              Overview
            </h1>
            <p className="text-sm text-[#4A5968] mt-0.5">
              {session.business.name} · {session.business.category}
            </p>
          </div>
          <Link
            href="/reviews"
            className="inline-flex items-center h-9 px-4 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652]"
          >
            Open Reviews
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs font-medium text-[#4A5968]">Total reviews</p>
            <p className="text-2xl font-semibold text-[#142235] tabular-nums mt-1">
              {metrics.totalReviews}
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs font-medium text-[#4A5968]">Average rating</p>
            <p className="text-2xl font-semibold text-[#142235] tabular-nums mt-1">
              {metrics.averageRating !== null
                ? `${metrics.averageRating.toFixed(1)} / 5`
                : "—"}
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs font-medium text-[#4A5968]">Sentiment split</p>
            <p className="text-sm font-semibold text-[#142235] tabular-nums mt-2">
              <span className="text-[#287A62]">
                {posSlice?.percentage ?? 0}% pos
              </span>{" "}
              ·{" "}
              <span className="text-[#B91C1C]">
                {negSlice?.percentage ?? 0}% neg
              </span>
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs font-medium text-[#4A5968]">Pending replies</p>
            <p className="text-2xl font-semibold text-[#287A62] tabular-nums mt-1">
              {metrics.pendingReplies}
            </p>
          </div>
        </div>

        {/* Charts */}
        <OverviewCharts
          sentimentSplit={metrics.sentimentSplit}
          volumeOverTime={metrics.volumeOverTime}
          themeStats={metrics.themeStats}
        />

        {/* Recent Reviews */}
        <section className="bg-white border border-[#E7ECE9] rounded-lg overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#E7ECE9] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#142235]">
              Recent reviews
            </h2>
            <Link
              href="/reviews"
              className="text-xs font-medium text-[#287A62] hover:underline"
            >
              View all
            </Link>
          </div>

          {allReviews.length === 0 ? (
            <div className="p-5 text-xs text-[#4A5968]">
              No reviews yet. Import a CSV or paste your first review on the{" "}
              <Link href="/reviews" className="text-[#287A62] underline">
                Reviews
              </Link>{" "}
              page.
            </div>
          ) : (
            <div className="divide-y divide-[#E7ECE9]">
              {allReviews.slice(0, 5).map((rev) => (
                <div
                  key={rev.id}
                  className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-[#172331] line-clamp-1">
                      {rev.review_text}
                    </p>
                    <p className="text-xs text-[#4A5968] mt-0.5 tabular-nums">
                      {rev.rating !== null ? `${rev.rating}/5 · ` : ""}
                      {rev.platform}
                      {rev.review_date ? ` · ${rev.review_date}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {rev.sentiment && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-medium border border-[#E7ECE9] bg-[#F7F9F8] capitalize">
                        {rev.sentiment}
                      </span>
                    )}
                    {rev.needs_human && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-medium border border-red-200 bg-red-50 text-[#B91C1C]">
                        Human review
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
