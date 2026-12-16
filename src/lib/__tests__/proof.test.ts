import { describe, expect, it } from "vitest";
import { BREAK_TEST_CASES, EVAL_TEST_CASES } from "@/lib/proof/datasets";
import {
  computeEvalSummary,
  computeTimeTrialStats,
  estimateTokenCost,
  type EvalCaseState,
} from "@/lib/proof/stats";

describe("Stage 3 Proof datasets and metrics", () => {
  it("contains 25 pre-authored evaluation cases and 10 break-test cases", () => {
    expect(EVAL_TEST_CASES).toHaveLength(25);
    expect(BREAK_TEST_CASES).toHaveLength(10);

    const categories = new Set(EVAL_TEST_CASES.map((c) => c.category));
    expect(categories.has("short")).toBe(true);
    expect(categories.has("long")).toBe(true);
    expect(categories.has("sarcastic")).toBe(true);
    expect(categories.has("mixed")).toBe(true);
    expect(categories.has("hindi_hinglish")).toBe(true);
    expect(categories.has("vague")).toBe(true);
    expect(categories.has("offensive")).toBe(true);
    expect(categories.has("false_claim")).toBe(true);
  });

  it("computes error rates and reviewer disagreements accurately", () => {
    const states: EvalCaseState[] = [
      {
        caseId: "EV-01",
        actualSentiment: "positive",
        actualAspects: ["food"],
        actualSupportingPhrase: "Best masala dosa",
        actualNeedsHuman: false,
        actualSeriousCategory: "none",
        actualReply: "Thank you!",
        runError: null,
        reviewer1Mark: "correct",
        reviewer2Mark: "correct",
        errorType: "none",
      },
      {
        caseId: "EV-02",
        actualSentiment: "neutral",
        actualAspects: ["service"],
        actualSupportingPhrase: "rushed",
        actualNeedsHuman: false,
        actualSeriousCategory: "none",
        actualReply: "Sorry to hear.",
        runError: null,
        reviewer1Mark: "wrong",
        reviewer2Mark: "acceptable",
        errorType: "sentiment_mismatch",
      },
    ];

    const summary = computeEvalSummary(states);
    expect(summary.reviewer1Completed).toBe(2);
    expect(summary.reviewer1WrongRate).toBe(50);
    expect(summary.reviewer2WrongRate).toBe(0);
    expect(summary.disagreements).toBe(1);
    expect(summary.errorTypeCounts.sentiment_mismatch).toBe(1);
  });

  it("computes time trial averages and token cost estimates", () => {
    const stats = computeTimeTrialStats([
      {
        id: "1",
        business: "Demo Dosa Café",
        taskNumber: 1,
        method: "usual",
        minutes: 12,
        ownerRating: 3,
        createdAt: "2026-12-16T00:00:00Z",
      },
      {
        id: "2",
        business: "Demo Dosa Café",
        taskNumber: 1,
        method: "VoiceFeed",
        minutes: 3,
        ownerRating: 5,
        createdAt: "2026-12-16T00:00:00Z",
      },
    ]);

    expect(stats.usualAvgMinutes).toBe(12);
    expect(stats.voicefeedAvgMinutes).toBe(3);
    expect(stats.voicefeedAvgRating).toBe(5);

    const cost = estimateTokenCost({
      promptTokens: 1000,
      outputTokens: 500,
      inputRatePerMillion: 0.1,
      outputRatePerMillion: 0.4,
    });
    expect(cost).toBeCloseTo(0.0003, 6);
  });
});
