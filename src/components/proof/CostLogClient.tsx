"use client";

import { useMemo, useState } from "react";
import { estimateTokenCost } from "@/lib/proof/stats";
import type { ApiUsageLog } from "@/types/database";

export function CostLogClient({ logs }: { logs: ApiUsageLog[] }) {
  const [inputRatePerMillion, setInputRatePerMillion] = useState("0.10");
  const [outputRatePerMillion, setOutputRatePerMillion] = useState("0.40");
  const [currency, setCurrency] = useState("USD");

  const inRate = Number(inputRatePerMillion) || 0;
  const outRate = Number(outputRatePerMillion) || 0;

  const summary = useMemo(() => {
    const analyzeLogs = logs.filter((l) => l.operation === "analyze");
    const replyLogs = logs.filter((l) => l.operation === "reply");

    const sumCost = (items: ApiUsageLog[]) =>
      items.reduce(
        (acc, item) =>
          acc +
          estimateTokenCost({
            promptTokens: item.prompt_tokens,
            outputTokens: item.output_tokens,
            inputRatePerMillion: inRate,
            outputRatePerMillion: outRate,
          }),
        0
      );

    const analyzeCost = sumCost(analyzeLogs);
    const replyCost = sumCost(replyLogs);

    return {
      totalCalls: logs.length,
      analyzeCount: analyzeLogs.length,
      replyCount: replyLogs.length,
      avgAnalyzeCost:
        analyzeLogs.length > 0 ? analyzeCost / analyzeLogs.length : null,
      avgReplyCost: replyLogs.length > 0 ? replyCost / replyLogs.length : null,
      totalCost: analyzeCost + replyCost,
    };
  }, [logs, inRate, outRate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
            Token &amp; Cost Log
          </h1>
          <p className="text-sm text-[#4A5968] mt-0.5">
            Computed from real Gemini API{" "}
            <code className="text-xs bg-[#EEF3F0] px-1 rounded">
              usageMetadata
            </code>
            . Cost figures are an{" "}
            <strong>estimate based on configurable token rates</strong>.
          </p>
        </div>
      </div>

      {/* Configurable token rates */}
      <section className="bg-white border border-[#E7ECE9] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#172331] mb-1">
            Currency label
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
          >
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#172331] mb-1">
            Input rate per 1M tokens ({currency})
          </label>
          <input
            type="number"
            step="0.01"
            min={0}
            value={inputRatePerMillion}
            onChange={(e) => setInputRatePerMillion(e.target.value)}
            className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] text-xs tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#172331] mb-1">
            Output rate per 1M tokens ({currency})
          </label>
          <input
            type="number"
            step="0.01"
            min={0}
            value={outputRatePerMillion}
            onChange={(e) => setOutputRatePerMillion(e.target.value)}
            className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] text-xs tabular-nums"
          />
        </div>
      </section>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
          <p className="text-xs text-[#4A5968]">
            Est. avg cost / analysis ({summary.analyzeCount} calls)
          </p>
          <p className="text-xl font-semibold text-[#142235] tabular-nums mt-1">
            {summary.avgAnalyzeCost !== null
              ? `${currency} ${summary.avgAnalyzeCost.toFixed(6)}`
              : "—"}
          </p>
        </div>
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
          <p className="text-xs text-[#4A5968]">
            Est. avg cost / reply ({summary.replyCount} calls)
          </p>
          <p className="text-xl font-semibold text-[#287A62] tabular-nums mt-1">
            {summary.avgReplyCost !== null
              ? `${currency} ${summary.avgReplyCost.toFixed(6)}`
              : "—"}
          </p>
        </div>
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
          <p className="text-xs text-[#4A5968]">
            Est. total ({summary.totalCalls} logged calls)
          </p>
          <p className="text-xl font-semibold text-[#142235] tabular-nums mt-1">
            {currency} {summary.totalCost.toFixed(6)}
          </p>
        </div>
      </div>

      {/* Real Log Table */}
      <div className="bg-white border border-[#E7ECE9] rounded-lg overflow-hidden">
        {logs.length === 0 ? (
          <p className="p-5 text-xs text-[#4A5968]">
            No real Gemini API calls logged yet for your signed-in business.
            Analyse a review or run an evaluation case with Gemini configured to
            record real token usage.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9F8] border-b border-[#E7ECE9] text-[#4A5968]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Operation</th>
                  <th className="px-4 py-2.5 font-medium">Model</th>
                  <th className="px-4 py-2.5 font-medium">Prompt tokens</th>
                  <th className="px-4 py-2.5 font-medium">Output tokens</th>
                  <th className="px-4 py-2.5 font-medium">Est. cost</th>
                  <th className="px-4 py-2.5 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE9]">
                {logs.map((l) => {
                  const est = estimateTokenCost({
                    promptTokens: l.prompt_tokens,
                    outputTokens: l.output_tokens,
                    inputRatePerMillion: inRate,
                    outputRatePerMillion: outRate,
                  });
                  return (
                    <tr key={l.id}>
                      <td className="px-4 py-2.5 font-medium capitalize">
                        {l.operation}
                      </td>
                      <td className="px-4 py-2.5">{l.model}</td>
                      <td className="px-4 py-2.5 tabular-nums">
                        {l.prompt_tokens}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums">
                        {l.output_tokens}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums">
                        {currency} {est.toFixed(6)}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-[#4A5968]">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
