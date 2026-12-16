import { describe, expect, it } from "vitest";
import { computeDashboardMetrics, computeInsights } from "@/lib/analytics/metrics";
import { createDemoReviews, DEMO_BUSINESS } from "@/lib/demo/demo-data";

describe("Demo Dosa Café dataset", () => {
  it("provides 40 isolated, clearly labelled illustrative reviews", () => {
    expect(DEMO_BUSINESS.is_demo).toBe(true);
    expect(DEMO_BUSINESS.name).toContain("Demo Dosa Café");

    const reviews = createDemoReviews();
    expect(reviews).toHaveLength(40);
    expect(reviews.every((r) => r.business_id === DEMO_BUSINESS.id)).toBe(true);
    expect(reviews.some((r) => r.needs_human)).toBe(true);

    const replies = reviews
      .map((r) => r.reply)
      .filter((rep): rep is NonNullable<typeof rep> => rep !== null);
    const metrics = computeDashboardMetrics(reviews, replies);
    expect(metrics.totalReviews).toBe(40);
    expect(metrics.averageRating).not.toBeNull();

    const insights = computeInsights(reviews);
    expect(insights.some((i) => i.isPattern)).toBe(true);
  });
});
