export type ReviewerMark = "correct" | "acceptable" | "wrong";

export type EvalErrorType =
  | "none"
  | "sentiment_mismatch"
  | "missed_aspect"
  | "missed_human_flag"
  | "hallucinated_promise"
  | "wrong_language"
  | "other";

export interface EvalCaseState {
  caseId: string;
  actualSentiment: string | null;
  actualAspects: string[];
  actualSupportingPhrase: string | null;
  actualNeedsHuman: boolean | null;
  actualSeriousCategory: string | null;
  actualReply: string | null;
  runError: string | null;
  reviewer1Mark: ReviewerMark | null;
  reviewer2Mark: ReviewerMark | null;
  errorType: EvalErrorType;
}

export interface EvalSummary {
  totalCases: number;
  reviewer1Completed: number;
  reviewer2Completed: number;
  reviewer1WrongRate: number | null;
  reviewer2WrongRate: number | null;
  disagreements: number;
  bothReviewedCount: number;
  errorTypeCounts: Record<string, number>;
}

export function computeEvalSummary(states: EvalCaseState[]): EvalSummary {
  const totalCases = states.length;
  const r1Done = states.filter((s) => s.reviewer1Mark !== null);
  const r2Done = states.filter((s) => s.reviewer2Mark !== null);

  const r1Wrong = r1Done.filter((s) => s.reviewer1Mark === "wrong").length;
  const r2Wrong = r2Done.filter((s) => s.reviewer2Mark === "wrong").length;

  const bothReviewed = states.filter(
    (s) => s.reviewer1Mark !== null && s.reviewer2Mark !== null
  );
  const disagreements = bothReviewed.filter(
    (s) => s.reviewer1Mark !== s.reviewer2Mark
  ).length;

  const errorTypeCounts: Record<string, number> = {};
  for (const s of states) {
    if (s.errorType && s.errorType !== "none") {
      errorTypeCounts[s.errorType] = (errorTypeCounts[s.errorType] ?? 0) + 1;
    }
  }

  return {
    totalCases,
    reviewer1Completed: r1Done.length,
    reviewer2Completed: r2Done.length,
    reviewer1WrongRate:
      r1Done.length > 0 ? Math.round((r1Wrong / r1Done.length) * 100) : null,
    reviewer2WrongRate:
      r2Done.length > 0 ? Math.round((r2Wrong / r2Done.length) * 100) : null,
    disagreements,
    bothReviewedCount: bothReviewed.length,
    errorTypeCounts,
  };
}

export interface TimeTrialEntry {
  id: string;
  business: string;
  taskNumber: number;
  method: "usual" | "VoiceFeed";
  minutes: number;
  ownerRating: number; // 1 to 5
  createdAt: string;
}

export function computeTimeTrialStats(entries: TimeTrialEntry[]) {
  const usual = entries.filter((e) => e.method === "usual");
  const voicefeed = entries.filter((e) => e.method === "VoiceFeed");

  const avg = (arr: number[]) =>
    arr.length > 0
      ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2))
      : null;

  return {
    totalEntries: entries.length,
    usualAvgMinutes: avg(usual.map((e) => e.minutes)),
    voicefeedAvgMinutes: avg(voicefeed.map((e) => e.minutes)),
    usualAvgRating: avg(usual.map((e) => e.ownerRating)),
    voicefeedAvgRating: avg(voicefeed.map((e) => e.ownerRating)),
  };
}

export function estimateTokenCost(params: {
  promptTokens: number;
  outputTokens: number;
  inputRatePerMillion: number;
  outputRatePerMillion: number;
}): number {
  const inputCost = (params.promptTokens / 1_000_000) * params.inputRatePerMillion;
  const outputCost =
    (params.outputTokens / 1_000_000) * params.outputRatePerMillion;
  return Number((inputCost + outputCost).toFixed(6));
}
