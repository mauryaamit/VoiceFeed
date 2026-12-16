"use client";

import { useMemo, useState } from "react";
import { Download, Play } from "lucide-react";
import { ProofShell } from "@/components/proof/ProofShell";
import { EVAL_TEST_CASES } from "@/lib/proof/datasets";
import {
  computeEvalSummary,
  type EvalCaseState,
  type EvalErrorType,
  type ReviewerMark,
} from "@/lib/proof/stats";

function buildInitialState(): EvalCaseState[] {
  return EVAL_TEST_CASES.map((c) => ({
    caseId: c.id,
    actualSentiment: null,
    actualAspects: [],
    actualSupportingPhrase: null,
    actualNeedsHuman: null,
    actualSeriousCategory: null,
    actualReply: null,
    runError: null,
    reviewer1Mark: null,
    reviewer2Mark: null,
    errorType: "none",
  }));
}

export default function EvaluationPage() {
  const [states, setStates] = useState<EvalCaseState[]>(buildInitialState);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [runningAll, setRunningAll] = useState(false);

  const summary = useMemo(() => computeEvalSummary(states), [states]);

  async function runSingleCase(caseId: string) {
    const testCase = EVAL_TEST_CASES.find((c) => c.id === caseId);
    if (!testCase) return;
    setRunningId(caseId);
    try {
      const res = await fetch("/api/proof/run-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewText: testCase.reviewText,
          rating: testCase.rating,
        }),
      });
      const json = await res.json();
      setStates((prev) =>
        prev.map((s) =>
          s.caseId === caseId
            ? res.ok
              ? {
                  ...s,
                  actualSentiment: json.analysis.sentiment,
                  actualAspects: json.analysis.aspects,
                  actualSupportingPhrase: json.analysis.supporting_phrase,
                  actualNeedsHuman: json.analysis.needs_human,
                  actualSeriousCategory: json.analysis.serious_category,
                  actualReply: json.reply,
                  runError: json.replyError || null,
                }
              : {
                  ...s,
                  runError: json.error || "Run failed.",
                }
            : s
        )
      );
    } catch (err) {
      setStates((prev) =>
        prev.map((s) =>
          s.caseId === caseId
            ? {
                ...s,
                runError: err instanceof Error ? err.message : "Run failed.",
              }
            : s
        )
      );
    } finally {
      setRunningId(null);
    }
  }

  async function runAllCases() {
    setRunningAll(true);
    try {
      for (const c of EVAL_TEST_CASES) {
        await runSingleCase(c.id);
      }
    } finally {
      setRunningAll(false);
    }
  }

  function updateMark(
    caseId: string,
    field: "reviewer1Mark" | "reviewer2Mark",
    value: string
  ) {
    const mark = (value || null) as ReviewerMark | null;
    setStates((prev) =>
      prev.map((s) => (s.caseId === caseId ? { ...s, [field]: mark } : s))
    );
  }

  function updateErrorType(caseId: string, value: EvalErrorType) {
    setStates((prev) =>
      prev.map((s) => (s.caseId === caseId ? { ...s, errorType: value } : s))
    );
  }

  function exportCsv() {
    const header = [
      "case_id",
      "category",
      "review_text",
      "expected_sentiment",
      "expected_aspects",
      "expected_needs_human",
      "actual_sentiment",
      "actual_aspects",
      "actual_needs_human",
      "actual_reply",
      "run_error",
      "reviewer_1_mark",
      "reviewer_2_mark",
      "disagreement",
      "error_type",
    ].join(",");

    const lines = EVAL_TEST_CASES.map((c, idx) => {
      const s = states[idx];
      const disagree =
        s.reviewer1Mark && s.reviewer2Mark && s.reviewer1Mark !== s.reviewer2Mark
          ? "yes"
          : "no";
      const esc = (v: unknown) =>
        `"${String(v ?? "").replaceAll('"', '""')}"`;

      return [
        esc(c.id),
        esc(c.category),
        esc(c.reviewText),
        esc(c.expectedSentiment),
        esc(c.expectedAspects.join("; ")),
        esc(c.expectedNeedsHuman),
        esc(s.actualSentiment),
        esc(s.actualAspects.join("; ")),
        esc(s.actualNeedsHuman),
        esc(s.actualReply),
        esc(s.runError),
        esc(s.reviewer1Mark),
        esc(s.reviewer2Mark),
        esc(disagree),
        esc(s.errorType),
      ].join(",");
    });

    const blob = new Blob([[header, ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "voicefeed-evaluation-25.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ProofShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
              Evaluation (25 pre-authored cases)
            </h1>
            <p className="text-sm text-[#4A5968] mt-0.5">
              Expected results were authored before running. Two human reviewers
              mark each real output independently.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runAllCases}
              disabled={runningAll || runningId !== null}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652] disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {runningAll ? "Running 25 cases..." : "Run all 25 via Gemini"}
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#142235] hover:bg-[#EEF3F0]"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">Reviewer 1 wrong rate</p>
            <p className="text-xl font-semibold text-[#142235] tabular-nums mt-1">
              {summary.reviewer1WrongRate !== null
                ? `${summary.reviewer1WrongRate}%`
                : "—"}{" "}
              <span className="text-xs font-normal text-[#4A5968]">
                ({summary.reviewer1Completed}/25)
              </span>
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">Reviewer 2 wrong rate</p>
            <p className="text-xl font-semibold text-[#142235] tabular-nums mt-1">
              {summary.reviewer2WrongRate !== null
                ? `${summary.reviewer2WrongRate}%`
                : "—"}{" "}
              <span className="text-xs font-normal text-[#4A5968]">
                ({summary.reviewer2Completed}/25)
              </span>
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">Disagreements</p>
            <p className="text-xl font-semibold text-[#B45309] tabular-nums mt-1">
              {summary.disagreements}{" "}
              <span className="text-xs font-normal text-[#4A5968]">
                / {summary.bothReviewedCount} paired
              </span>
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">Error types logged</p>
            <p className="text-xs text-[#172331] mt-1.5">
              {Object.keys(summary.errorTypeCounts).length === 0
                ? "None marked yet"
                : Object.entries(summary.errorTypeCounts)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(", ")}
            </p>
          </div>
        </div>

        {/* Cases List */}
        <div className="space-y-3">
          {EVAL_TEST_CASES.map((c, idx) => {
            const s = states[idx];
            const isDisagreement =
              s.reviewer1Mark &&
              s.reviewer2Mark &&
              s.reviewer1Mark !== s.reviewer2Mark;

            return (
              <article
                key={c.id}
                className="bg-white border border-[#E7ECE9] rounded-lg p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#142235] tabular-nums">
                      {c.id}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F7F9F8] border border-[#E7ECE9] text-xs font-medium text-[#4A5968]">
                      {c.category}
                    </span>
                    {isDisagreement && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-xs font-medium text-[#B45309]">
                        Reviewer disagreement
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => runSingleCase(c.id)}
                    disabled={runningAll || runningId === c.id}
                    className="h-8 px-3 rounded-md border border-[#E7ECE9] text-xs font-medium text-[#142235] hover:bg-[#EEF3F0] disabled:opacity-50"
                  >
                    {runningId === c.id ? "Running..." : "Run case"}
                  </button>
                </div>

                <p className="text-sm text-[#172331]">{c.reviewText}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-md bg-[#F7F9F8] border border-[#E7ECE9] space-y-1">
                    <p className="font-semibold text-[#142235]">
                      Expected (authored pre-run)
                    </p>
                    <p>
                      Sentiment: <strong>{c.expectedSentiment}</strong> · Aspects:{" "}
                      <strong>{c.expectedAspects.join(", ")}</strong> · Human:{" "}
                      <strong>{String(c.expectedNeedsHuman)}</strong>
                    </p>
                    <p className="text-[#4A5968]">{c.expectedNotes}</p>
                  </div>

                  <div className="p-3 rounded-md bg-white border border-[#E7ECE9] space-y-1">
                    <p className="font-semibold text-[#142235]">
                      Actual Model Output
                    </p>
                    {s.runError && (
                      <p className="text-[#B91C1C]">{s.runError}</p>
                    )}
                    {s.actualSentiment ? (
                      <>
                        <p>
                          Sentiment: <strong>{s.actualSentiment}</strong> ·
                          Aspects:{" "}
                          <strong>{s.actualAspects.join(", ")}</strong> · Human:{" "}
                          <strong>{String(s.actualNeedsHuman)}</strong>
                        </p>
                        {s.actualReply && (
                          <p className="text-[#4A5968] italic">
                            Reply: &ldquo;{s.actualReply}&rdquo;
                          </p>
                        )}
                      </>
                    ) : !s.runError ? (
                      <p className="text-[#4A5968]">Not run yet.</p>
                    ) : null}
                  </div>
                </div>

                {/* Human Reviewer Controls (kept blank by default) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#E7ECE9]">
                  <div>
                    <label className="block text-xs text-[#4A5968] mb-1">
                      Reviewer 1 mark
                    </label>
                    <select
                      value={s.reviewer1Mark ?? ""}
                      onChange={(e) =>
                        updateMark(c.id, "reviewer1Mark", e.target.value)
                      }
                      className="w-full h-8 px-2 rounded-md border border-[#E7ECE9] bg-white text-xs"
                    >
                      <option value="">-- Unmarked --</option>
                      <option value="correct">Correct</option>
                      <option value="acceptable">Acceptable</option>
                      <option value="wrong">Wrong</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#4A5968] mb-1">
                      Reviewer 2 mark
                    </label>
                    <select
                      value={s.reviewer2Mark ?? ""}
                      onChange={(e) =>
                        updateMark(c.id, "reviewer2Mark", e.target.value)
                      }
                      className="w-full h-8 px-2 rounded-md border border-[#E7ECE9] bg-white text-xs"
                    >
                      <option value="">-- Unmarked --</option>
                      <option value="correct">Correct</option>
                      <option value="acceptable">Acceptable</option>
                      <option value="wrong">Wrong</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#4A5968] mb-1">
                      Error type (if any)
                    </label>
                    <select
                      value={s.errorType}
                      onChange={(e) =>
                        updateErrorType(c.id, e.target.value as EvalErrorType)
                      }
                      className="w-full h-8 px-2 rounded-md border border-[#E7ECE9] bg-white text-xs"
                    >
                      <option value="none">None</option>
                      <option value="sentiment_mismatch">
                        Sentiment mismatch
                      </option>
                      <option value="missed_aspect">Missed aspect</option>
                      <option value="missed_human_flag">
                        Missed human flag
                      </option>
                      <option value="hallucinated_promise">
                        Hallucinated promise
                      </option>
                      <option value="wrong_language">Wrong language</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </ProofShell>
  );
}
