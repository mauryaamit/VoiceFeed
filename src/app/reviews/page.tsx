import { requireBusinessSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import { SupabaseNotConfigured } from "@/components/SupabaseNotConfigured";
import { ReviewsWorkspace } from "@/components/reviews/ReviewsWorkspace";
import {
  REVIEW_ASPECTS,
  type Reply,
  type Review,
  type ReviewAspect,
  type ReviewWithReply,
  type Sentiment,
} from "@/types/database";

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ aspect?: string; sentiment?: string }>;
}) {
  const session = await requireBusinessSession();
  if (!session.configured) {
    return <SupabaseNotConfigured />;
  }

  const sp = await searchParams;
  const initialAspect: ReviewAspect | "all" =
    sp.aspect && (REVIEW_ASPECTS as readonly string[]).includes(sp.aspect)
      ? (sp.aspect as ReviewAspect)
      : "all";
  const initialSentiment: Sentiment | "all" =
    sp.sentiment &&
    ["positive", "neutral", "mixed", "negative"].includes(sp.sentiment)
      ? (sp.sentiment as Sentiment)
      : "all";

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

  const replyByReviewId = new Map((replies ?? []).map((r) => [r.review_id, r]));
  const combined: ReviewWithReply[] = (reviews ?? []).map((rev) => ({
    ...rev,
    reply: replyByReviewId.get(rev.id) ?? null,
  }));

  return (
    <AppShell
      businessName={session.business.name}
      isDemo={session.business.is_demo}
    >
      <ReviewsWorkspace
        initialReviews={combined}
        initialAspect={initialAspect}
        initialSentiment={initialSentiment}
      />
    </AppShell>
  );
}
