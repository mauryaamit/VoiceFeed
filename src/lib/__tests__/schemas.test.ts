import { describe, expect, it } from "vitest";
import { AnalysisOutputSchema, ReplyDraftSchema } from "@/lib/ai/schemas";

describe("AI Zod schemas", () => {
  it("validates a well-formed analysis response", () => {
    const parsed = AnalysisOutputSchema.parse({
      sentiment: "mixed",
      aspects: ["food", "waiting time"],
      supporting_phrase: "dosa was crisp, though waiting took 20 mins",
      needs_human: false,
      serious_category: "none",
      confidence: 0.87,
    });
    expect(parsed.sentiment).toBe("mixed");
  });

  it("rejects invalid aspect or out-of-range confidence", () => {
    expect(() =>
      AnalysisOutputSchema.parse({
        sentiment: "positive",
        aspects: ["nonexistent_aspect"],
        supporting_phrase: "great",
        needs_human: false,
        serious_category: "none",
        confidence: 1.5,
      })
    ).toThrow();
  });

  it("validates reply draft length", () => {
    expect(() => ReplyDraftSchema.parse({ reply_text: "ok" })).toThrow();
    expect(
      ReplyDraftSchema.parse({
        reply_text: "Thank you for visiting us! We look forward to welcoming you again.",
      }).reply_text
    ).toContain("Thank you");
  });
});
