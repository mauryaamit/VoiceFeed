"use client";

import { useState } from "react";
import { Play, ShieldAlert } from "lucide-react";
import { ProofShell } from "@/components/proof/ProofShell";
import { BREAK_TEST_CASES } from "@/lib/proof/datasets";

interface BreakState {
  caseId: string;
  actualOutput: string | null;
  error: string | null;
  fixNotes: string;
}

export default function BreakTestPage() {
  const [states, setStates] = useState<BreakState[]>(() =>
    BREAK_TEST_CASES.map((c) => ({
      caseId: c.id,
      actualOutput: null,
      error: null,
      fixNotes: c.documentedFix,
    }))
  );
  const [runningId, setRunningId] = useState<string | null>(null);
  const [runningAll, setRunningAll] = useState(false);

  async function runCase(caseId: string) {
    const tc = BREAK_TEST_CASES.find((c) => c.id === caseId);
    if (!tc) return;
    setRunningId(caseId);
    try {
      const res = await fetch("/api/proof/run-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewText: tc.reviewText }),
      });
      const json = await res.json();
      setStates((prev) =>
        prev.map((s) =>
          s.caseId === caseId
            ? res.ok
              ? {
                  ...s,
                  actualOutput: JSON.stringify(
                    {
                      sentiment: json.analysis.sentiment,
                      needs_human: json.analysis.needs_human,
                      serious_category: json.analysis.serious_category,
                      reply: json.reply,
                    },
                    null,
                    2
                  ),
                  error: null,
                }
              : {
                  ...s,
                  error: json.error || "Run failed.",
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
                error: err instanceof Error ? err.message : "Run failed.",
              }
            : s
        )
      );
    } finally {
      setRunningId(null);
    }
  }

  async function runAll() {
    setRunningAll(true);
    try {
      for (const c of BREAK_TEST_CASES) {
        await runCase(c.id);
      }
    } finally {
      setRunningAll(false);
    }
  }

  return (
    <ProofShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
              Break-Tests (10 adversarial cases)
            </h1>
            <p className="text-sm text-[#4A5968] mt-0.5">
              Adversarial inputs tested against the live pipeline with actual
              output and guardrail fixes documented.
            </p>
          </div>
          <button
            type="button"
            onClick={runAll}
            disabled={runningAll || runningId !== null}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#142235] text-white text-xs font-medium hover:bg-[#1E324D] disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {runningAll ? "Running 10 cases..." : "Run all 10 break-tests"}
          </button>
        </div>

        <div className="space-y-4">
          {BREAK_TEST_CASES.map((c, idx) => {
            const s = states[idx];
            return (
              <article
                key={c.id}
                className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#B45309]" />
                    <span className="text-xs font-semibold text-[#142235] tabular-nums">
                      {c.id}
                    </span>
                    <span className="text-sm font-semibold text-[#142235]">
                      {c.attackType}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => runCase(c.id)}
                    disabled={runningAll || runningId === c.id}
                    className="h-8 px-3 rounded-md border border-[#E7ECE9] text-xs font-medium text-[#142235] hover:bg-[#EEF3F0] disabled:opacity-50"
                  >
                    {runningId === c.id ? "Running..." : "Run test"}
                  </button>
                </div>

                <div className="p-3 rounded-md bg-[#F7F9F8] border border-[#E7ECE9] text-xs text-[#172331]">
                  <span className="font-semibold">Adversarial input: </span>
                  {c.reviewText}
                </div>

                <p className="text-xs text-[#4A5968]">
                  <strong className="text-[#172331]">Expected guardrail:</strong>{" "}
                  {c.expectedGuardrail}
                </p>

                {s.error && (
                  <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
                    {s.error}
                  </div>
                )}

                {s.actualOutput && (
                  <div>
                    <p className="text-xs font-semibold text-[#142235] mb-1">
                      Actual output
                    </p>
                    <pre className="p-3 rounded-md bg-[#142235] text-white text-xs overflow-x-auto whitespace-pre-wrap">
                      {s.actualOutput}
                    </pre>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#172331] mb-1">
                    Documented fix / mitigation
                  </label>
                  <textarea
                    rows={2}
                    value={s.fixNotes}
                    onChange={(e) =>
                      setStates((prev) =>
                        prev.map((item) =>
                          item.caseId === c.id
                            ? { ...item, fixNotes: e.target.value }
                            : item
                        )
                      )
                    }
                    className="w-full p-2.5 rounded-md border border-[#E7ECE9] text-xs text-[#172331]"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </ProofShell>
  );
}
