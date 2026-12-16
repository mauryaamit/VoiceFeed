"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { RotateCcw, Check, Copy, AlertTriangle, Star } from "lucide-react";
import {
  computeDashboardMetrics,
  computeInsights,
  filterReviews,
  type ReviewFilters,
} from "@/lib/analytics/metrics";
import { createDemoReviews, DEMO_BUSINESS } from "@/lib/demo/demo-data";
import { OverviewCharts } from "@/components/overview/OverviewCharts";
import { InsightsWorkspace } from "@/components/insights/InsightsWorkspace";
import {
  REVIEW_ASPECTS,
  type Reply,
  type ReplyStatus,
  type ReviewAspect,
  type ReviewWithReply,
  type Sentiment,
} from "@/types/database";

const DEFAULT_FILTERS: ReviewFilters = {
  sentiment: "all",
  rating: "all",
  aspect: "all",
  replyStatus: "all",
  dateFrom: "",
  dateTo: "",
  search: "",
};

export function DemoWorkspace() {
  const [tab, setTab] = useState<"overview" | "reviews" | "insights">(
    "overview"
  );
  const [reviews, setReviews] = useState<ReviewWithReply[]>(() =>
    createDemoReviews()
  );
  const [filters, setFilters] = useState<ReviewFilters>(DEFAULT_FILTERS);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const replies = useMemo(
    () =>
      reviews
        .map((r) => r.reply)
        .filter((rep): rep is Reply => rep !== null),
    [reviews]
  );

  const metrics = useMemo(
    () => computeDashboardMetrics(reviews, replies),
    [reviews, replies]
  );
  const insights = useMemo(() => computeInsights(reviews), [reviews]);
  const filtered = useMemo(
    () => filterReviews(reviews, filters),
    [reviews, filters]
  );

  function handleResetDemo() {
    setReviews(createDemoReviews());
    setFilters(DEFAULT_FILTERS);
  }

  function handleDraftDemoReply(review: ReviewWithReply) {
    const replyText = review.needs_human
      ? "Thank you for bringing this to our attention. We take this very seriously and would like to look into it directly. Please contact our café manager so we can follow up."
      : `Thank you for your feedback on ${DEMO_BUSINESS.name.replace(
          " (Illustrative)",
          ""
        )}! We appreciate you sharing your experience. Warm regards, Team Demo Dosa Café.`;

    const newReply: Reply = {
      id: `demo-rep-${review.id}`,
      review_id: review.id,
      business_id: DEMO_BUSINESS.id,
      draft_text: replyText,
      final_text: replyText,
      status: "draft",
      flagged_wrong: false,
      flag_reason: "",
      model_used: "illustrative-demo",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setReviews((prev) =>
      prev.map((r) => (r.id === review.id ? { ...r, reply: newReply } : r))
    );
  }

  function handleUpdateDemoReply(
    reviewId: string,
    updates: Partial<Reply>
  ) {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId && r.reply
          ? { ...r, reply: { ...r.reply, ...updates } }
          : r
      )
    );
  }

  async function handleCopy(reviewId: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(reviewId);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#172331] flex flex-col">
      {/* Demo Banner */}
      <div className="bg-[#142235] text-white text-xs px-4 py-2 text-center">
        <strong>Illustrative Demo Workspace:</strong> Fictional &ldquo;Demo Dosa
        Café&rdquo; (40 invented reviews). Isolated from real business data.
      </div>

      <header className="bg-white border-b border-[#E7ECE9] sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Image src="/logo.svg" alt="VoiceFeed" width={132} height={26} />
            </Link>
            <nav className="flex items-center gap-1">
              {(["overview", "reviews", "insights"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize ${
                    tab === t
                      ? "bg-[#142235] text-white"
                      : "text-[#4A5968] hover:bg-[#EEF3F0]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#142235] hover:bg-[#EEF3F0]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset demo
            </button>
            <Link
              href="/signup"
              className="inline-flex items-center h-8 px-3 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652]"
            >
              Create real account
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {tab === "overview" && (
          <>
            <div>
              <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
                {DEMO_BUSINESS.name}
              </h1>
              <p className="text-sm text-[#4A5968] mt-0.5">
                {DEMO_BUSINESS.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
                <p className="text-xs text-[#4A5968]">Total reviews</p>
                <p className="text-2xl font-semibold text-[#142235] tabular-nums mt-1">
                  {metrics.totalReviews}
                </p>
              </div>
              <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
                <p className="text-xs text-[#4A5968]">Average rating</p>
                <p className="text-2xl font-semibold text-[#142235] tabular-nums mt-1">
                  {metrics.averageRating?.toFixed(1) ?? "—"} / 5
                </p>
              </div>
              <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
                <p className="text-xs text-[#4A5968]">Sentiment split</p>
                <p className="text-sm font-semibold tabular-nums mt-2">
                  <span className="text-[#287A62]">
                    {metrics.sentimentSplit.find((s) => s.sentiment === "positive")
                      ?.percentage ?? 0}
                    % pos
                  </span>{" "}
                  ·{" "}
                  <span className="text-[#B91C1C]">
                    {metrics.sentimentSplit.find((s) => s.sentiment === "negative")
                      ?.percentage ?? 0}
                    % neg
                  </span>
                </p>
              </div>
              <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
                <p className="text-xs text-[#4A5968]">Pending replies</p>
                <p className="text-2xl font-semibold text-[#287A62] tabular-nums mt-1">
                  {metrics.pendingReplies}
                </p>
              </div>
            </div>

            <OverviewCharts
              sentimentSplit={metrics.sentimentSplit}
              volumeOverTime={metrics.volumeOverTime}
              themeStats={metrics.themeStats}
            />
          </>
        )}

        {tab === "reviews" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
                Demo Reviews ({filtered.length} / {reviews.length})
              </h1>
            </div>

            <div className="bg-white border border-[#E7ECE9] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <input
                type="search"
                value={filters.search}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, search: e.target.value }))
                }
                placeholder="Search demo reviews..."
                className="h-9 px-3 rounded-md border border-[#E7ECE9] text-xs"
              />
              <select
                value={filters.sentiment}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sentiment: e.target.value as Sentiment | "all",
                  }))
                }
                className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
              >
                <option value="all">All sentiments</option>
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="mixed">Mixed</option>
                <option value="negative">Negative</option>
              </select>
              <select
                value={filters.aspect}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    aspect: e.target.value as ReviewAspect | "all",
                  }))
                }
                className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
              >
                <option value="all">All aspects</option>
                {REVIEW_ASPECTS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <select
                value={filters.replyStatus}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    replyStatus: e.target.value as "all" | "none" | ReplyStatus,
                  }))
                }
                className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
              >
                <option value="all">All reply statuses</option>
                <option value="none">No reply</option>
                <option value="draft">Draft</option>
                <option value="approved">Approved</option>
                <option value="posted">Posted</option>
              </select>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="h-9 px-3 rounded-md border border-[#E7ECE9] text-xs font-medium text-[#4A5968] hover:bg-[#EEF3F0]"
              >
                Clear filters
              </button>
            </div>

            <div className="space-y-3">
              {filtered.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white border border-[#E7ECE9] rounded-lg p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-[#4A5968]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#142235] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#287A62] text-[#287A62]" />
                        {rev.rating}/5
                      </span>
                      <span>· {rev.review_date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#F7F9F8] border border-[#E7ECE9] capitalize">
                        {rev.sentiment}
                      </span>
                      {rev.needs_human && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#B91C1C]">
                          <AlertTriangle className="w-3 h-3" />
                          Human review required
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[#172331]">{rev.review_text}</p>

                  {!rev.reply ? (
                    <button
                      type="button"
                      onClick={() => handleDraftDemoReply(rev)}
                      className="h-8 px-3 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652]"
                    >
                      Draft illustrative reply
                    </button>
                  ) : (
                    <div className="border-t border-[#E7ECE9] pt-3 space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-[#EEF3F0] border border-[#E7ECE9] font-medium">
                          AI-assisted draft (Demo)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F7F9F8] border border-[#E7ECE9] capitalize">
                          {rev.reply.status}
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={rev.reply.final_text}
                        onChange={(e) =>
                          handleUpdateDemoReply(rev.id, {
                            final_text: e.target.value,
                          })
                        }
                        className="w-full p-2.5 rounded-md border border-[#E7ECE9] text-xs"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateDemoReply(rev.id, { status: "approved" })
                          }
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-[#287A62] text-white text-xs font-medium"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(rev.id, rev.reply!.final_text)
                          }
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-[#142235] text-white text-xs font-medium"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copiedId === rev.id ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {tab === "insights" && <InsightsWorkspace insights={insights} />}
      </main>
    </div>
  );
}
