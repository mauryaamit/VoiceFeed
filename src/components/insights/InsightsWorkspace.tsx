"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import type { InsightItem } from "@/lib/analytics/metrics";

export function InsightsWorkspace({
  insights,
}: {
  insights: InsightItem[];
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const patterns = insights.filter((i) => i.isPattern);
  const earlySignals = insights.filter((i) => !i.isPattern);

  function renderCard(item: InsightItem) {
    const isExpanded = expandedId === item.id;
    const sentimentFilter =
      item.polarity === "praise" ? "positive" : "negative";

    return (
      <article
        key={item.id}
        className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-md text-xs font-medium border ${
                  item.isPattern
                    ? item.polarity === "praise"
                      ? "bg-[#EEF3F0] text-[#287A62] border-[#82CDB5]"
                      : "bg-red-50 text-[#B91C1C] border-red-200"
                    : "bg-[#F7F9F8] text-[#4A5968] border-[#E7ECE9]"
                }`}
              >
                {item.label}
              </span>
              <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-[#F7F9F8] text-[#142235] border border-[#E7ECE9] capitalize">
                {item.aspect}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-[#142235]">
              {item.observation}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setExpandedId(isExpanded ? null : item.id)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[#E7ECE9] bg-[#F7F9F8] text-xs font-medium text-[#142235] hover:bg-[#EEF3F0] tabular-nums shrink-0"
          >
            {item.supportingCount} supporting{" "}
            {item.supportingCount === 1 ? "review" : "reviews"}
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="p-3 rounded-md bg-[#F7F9F8] border border-[#E7ECE9] text-xs text-[#172331]">
          <span className="font-semibold text-[#287A62]">Suggestion: </span>
          {item.suggestedAction}
        </div>

        {isExpanded && (
          <div className="border-t border-[#E7ECE9] pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#142235]">
                Supporting reviews
              </p>
              <Link
                href={`/reviews?aspect=${encodeURIComponent(
                  item.aspect
                )}&sentiment=${sentimentFilter}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#287A62] hover:underline"
              >
                Open in Reviews
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
            <ul className="space-y-2">
              {item.supportingReviews.map((rev) => (
                <li
                  key={rev.id}
                  className="p-3 rounded-md border border-[#E7ECE9] bg-white text-xs space-y-1"
                >
                  <p className="text-[#172331] leading-relaxed">
                    {rev.review_text}
                  </p>
                  {rev.supporting_phrase && (
                    <p className="text-[#4A5968] italic">
                      Quote: &ldquo;{rev.supporting_phrase}&rdquo;
                    </p>
                  )}
                  <p className="text-[#4A5968] tabular-nums">
                    {rev.rating !== null ? `${rev.rating}/5 · ` : ""}
                    {rev.platform}
                    {rev.review_date ? ` · ${rev.review_date}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
          Insights
        </h1>
        <p className="text-sm text-[#4A5968] mt-0.5">
          Observations grouped from analysed reviews. Only themes with 3 or more
          supporting reviews are marked as patterns.
        </p>
      </div>

      {insights.length === 0 ? (
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-6 text-sm text-[#4A5968]">
          Analyse reviews on the{" "}
          <Link href="/reviews" className="text-[#287A62] font-medium underline">
            Reviews
          </Link>{" "}
          page to generate insights.
        </div>
      ) : (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[#142235]">
              Patterns (3+ supporting reviews)
            </h2>
            {patterns.length === 0 ? (
              <p className="text-xs text-[#4A5968] bg-white border border-[#E7ECE9] rounded-lg p-4">
                No aspect has 3 or more supporting reviews yet.
              </p>
            ) : (
              <div className="space-y-3">{patterns.map(renderCard)}</div>
            )}
          </section>

          {earlySignals.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-[#4A5968]">
                Early signals (fewer than 3 supporting reviews — not patterns)
              </h2>
              <div className="space-y-3">{earlySignals.map(renderCard)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
