import { describe, expect, it } from "vitest";
import {
  computeDashboardMetrics,
  computeInsights,
  filterReviews,
} from "@/lib/analytics/metrics";
import type { Reply, Review, ReviewWithReply } from "@/types/database";

function makeReview(overrides: Partial<Review>): Review {
  return {
    id: overrides.id ?? "rev-1",
    business_id: "biz-1",
    review_text: overrides.review_text ?? "Good dosa",
    rating: overrides.rating ?? 5,
    review_date: overrides.review_date ?? "2026-11-10",
    platform: overrides.platform ?? "Google",
    location: overrides.location ?? "Indiranagar",
    reviewer_name: overrides.reviewer_name ?? "",
    dedup_hash: overrides.dedup_hash ?? "hash-1",
    analysis_status: overrides.analysis_status ?? "completed",
    sentiment: overrides.sentiment ?? "positive",
    aspects: overrides.aspects ?? ["food"],
    supporting_phrase: overrides.supporting_phrase ?? "Good dosa",
    needs_human: overrides.needs_human ?? false,
    serious_category: overrides.serious_category ?? "none",
    confidence: overrides.confidence ?? 0.9,
    analysis_error: null,
    model_used: "gemini-3.5-flash-lite",
    created_at: "2026-11-10T10:00:00Z",
  };
}

describe("Dashboard metrics and insights", () => {
  it("computes counts, average rating, sentiment percentages, and pending replies in code", () => {
    const reviews: Review[] = [
      makeReview({ id: "1", rating: 5, sentiment: "positive", aspects: ["food"] }),
      makeReview({ id: "2", rating: 4, sentiment: "positive", aspects: ["food"] }),
      makeReview({ id: "3", rating: 2, sentiment: "negative", aspects: ["waiting time"] }),
      makeReview({ id: "4", rating: 3, sentiment: "mixed", aspects: ["food", "waiting time"] }),
    ];
    const replies: Reply[] = [
      {
        id: "rep-1",
        review_id: "1",
        business_id: "biz-1",
        draft_text: "Thanks",
        final_text: "Thanks",
        status: "approved",
        flagged_wrong: false,
        flag_reason: "",
        model_used: "gemini-3.5-flash-lite",
        created_at: "2026-11-10T11:00:00Z",
        updated_at: "2026-11-10T11:00:00Z",
      },
    ];

    const metrics = computeDashboardMetrics(reviews, replies);
    expect(metrics.totalReviews).toBe(4);
    expect(metrics.averageRating).toBe(3.5);
    expect(metrics.pendingReplies).toBe(3);

    const pos = metrics.sentimentSplit.find((s) => s.sentiment === "positive");
    expect(pos?.count).toBe(2);
    expect(pos?.percentage).toBe(50);
  });

  it("never labels fewer than 3 supporting reviews as a pattern", () => {
    const reviews: Review[] = [
      makeReview({ id: "1", sentiment: "negative", aspects: ["waiting time"] }),
      makeReview({ id: "2", sentiment: "negative", aspects: ["waiting time"] }),
      makeReview({ id: "3", sentiment: "positive", aspects: ["food"] }),
      makeReview({ id: "4", sentiment: "positive", aspects: ["food"] }),
      makeReview({ id: "5", sentiment: "positive", aspects: ["food"] }),
    ];

    const insights = computeInsights(reviews);
    const waitInsight = insights.find((i) => i.aspect === "waiting time");
    const foodInsight = insights.find((i) => i.aspect === "food");

    expect(waitInsight?.supportingCount).toBe(2);
    expect(waitInsight?.isPattern).toBe(false);
    expect(waitInsight?.label).toContain("not a pattern");

    expect(foodInsight?.supportingCount).toBe(3);
    expect(foodInsight?.isPattern).toBe(true);
    expect(foodInsight?.label).toBe("Pattern");
  });

  it("filters reviews by sentiment, rating, aspect, replyStatus, date, and search", () => {
    const items: ReviewWithReply[] = [
      {
        ...makeReview({
          id: "1",
          rating: 2,
          sentiment: "negative",
          aspects: ["waiting time"],
          review_date: "2026-11-05",
          review_text: "Waited 30 minutes for masala dosa",
        }),
        reply: null,
      },
      {
        ...makeReview({
          id: "2",
          rating: 5,
          sentiment: "positive",
          aspects: ["food"],
          review_date: "2026-11-12",
          review_text: "Best filter coffee in Indiranagar",
        }),
        reply: null,
      },
    ];

    const filtered = filterReviews(items, {
      sentiment: "negative",
      rating: "2",
      aspect: "waiting time",
      replyStatus: "none",
      dateFrom: "2026-11-01",
      dateTo: "2026-11-10",
      search: "masala",
    });

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe("1");
  });
});
