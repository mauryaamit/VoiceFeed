"use client";

import { useMemo, useState } from "react";
import { Plus, Play, Search, X } from "lucide-react";
import {
  REVIEW_ASPECTS,
  type ReplyStatus,
  type ReviewAspect,
  type ReviewWithReply,
  type Sentiment,
} from "@/types/database";
import { filterReviews, type ReviewFilters } from "@/lib/analytics/metrics";
import { ImportModal } from "./ImportModal";
import { ReviewCard } from "./ReviewCard";

const DEFAULT_FILTERS: ReviewFilters = {
  sentiment: "all",
  rating: "all",
  aspect: "all",
  replyStatus: "all",
  dateFrom: "",
  dateTo: "",
  search: "",
};

export function ReviewsWorkspace({
  initialReviews,
  initialAspect = "all",
  initialSentiment = "all",
}: {
  initialReviews: ReviewWithReply[];
  initialAspect?: ReviewAspect | "all";
  initialSentiment?: Sentiment | "all";
}) {
  const [reviews, setReviews] = useState<ReviewWithReply[]>(initialReviews);
  const [importOpen, setImportOpen] = useState(false);
  const [batchAnalyzing, setBatchAnalyzing] = useState(false);
  const [filters, setFilters] = useState<ReviewFilters>({
    ...DEFAULT_FILTERS,
    aspect: initialAspect,
    sentiment: initialSentiment,
  });

  const existingHashes = useMemo(
    () => new Set(reviews.map((r) => r.dedup_hash)),
    [reviews]
  );

  const pendingReviews = useMemo(
    () => reviews.filter((r) => r.analysis_status === "pending"),
    [reviews]
  );

  const filteredReviews = useMemo(
    () => filterReviews(reviews, filters),
    [reviews, filters]
  );

  const hasActiveFilters =
    filters.sentiment !== "all" ||
    filters.rating !== "all" ||
    filters.aspect !== "all" ||
    filters.replyStatus !== "all" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "" ||
    filters.search.trim() !== "";

  function handleImported(created: ReviewWithReply[]) {
    setReviews((prev) => [...created, ...prev]);
  }

  function handleReviewUpdated(updated: ReviewWithReply) {
    setReviews((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
  }

  async function handleAnalyzePending() {
    if (pendingReviews.length === 0) return;
    setBatchAnalyzing(true);
    try {
      for (const rev of pendingReviews.slice(0, 10)) {
        const res = await fetch(`/api/reviews/${rev.id}/analyze`, {
          method: "POST",
        });
        const json = await res.json();
        if (json.review) {
          handleReviewUpdated({ ...json.review, reply: rev.reply });
        }
      }
    } finally {
      setBatchAnalyzing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
            Reviews
          </h1>
          <p className="text-sm text-[#4A5968] mt-0.5 tabular-nums">
            Showing {filteredReviews.length} of {reviews.length} ·{" "}
            {pendingReviews.length} pending analysis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pendingReviews.length > 0 && (
            <button
              type="button"
              onClick={handleAnalyzePending}
              disabled={batchAnalyzing}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#142235] hover:bg-[#EEF3F0] disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 text-[#287A62]" />
              {batchAnalyzing
                ? "Analysing..."
                : `Analyse pending (${Math.min(pendingReviews.length, 10)})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652]"
          >
            <Plus className="w-4 h-4" />
            Add reviews
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      {reviews.length > 0 && (
        <section
          aria-label="Review filters"
          className="bg-white border border-[#E7ECE9] rounded-lg p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 text-[#4A5968] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={filters.search}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, search: e.target.value }))
                }
                placeholder="Search review text, phrase, location..."
                aria-label="Search reviews"
                className="w-full h-9 pl-8 pr-3 rounded-md border border-[#E7ECE9] text-xs text-[#172331] focus:outline-none focus:border-[#287A62]"
              />
            </div>

            <select
              aria-label="Filter by sentiment"
              value={filters.sentiment}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sentiment: e.target.value as Sentiment | "all",
                }))
              }
              className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs text-[#172331]"
            >
              <option value="all">All sentiments</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="mixed">Mixed</option>
              <option value="negative">Negative</option>
            </select>

            <select
              aria-label="Filter by rating"
              value={filters.rating}
              onChange={(e) =>
                setFilters((f) => ({ ...f, rating: e.target.value }))
              }
              className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs text-[#172331]"
            >
              <option value="all">All ratings</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>
                  {n} star{n === 1 ? "" : "s"}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by aspect"
              value={filters.aspect}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  aspect: e.target.value as ReviewAspect | "all",
                }))
              }
              className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs text-[#172331]"
            >
              <option value="all">All aspects</option>
              {REVIEW_ASPECTS.map((aspect) => (
                <option key={aspect} value={aspect}>
                  {aspect}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by reply status"
              value={filters.replyStatus}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  replyStatus: e.target.value as "all" | "none" | ReplyStatus,
                }))
              }
              className="h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs text-[#172331]"
            >
              <option value="all">All reply statuses</option>
              <option value="none">No reply drafted</option>
              <option value="draft">Draft</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="posted">Posted</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs text-[#4A5968]">
              <label htmlFor="date-from">From</label>
              <input
                id="date-from"
                type="date"
                value={filters.dateFrom}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, dateFrom: e.target.value }))
                }
                className="h-8 px-2 rounded-md border border-[#E7ECE9] text-xs text-[#172331]"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#4A5968]">
              <label htmlFor="date-to">To</label>
              <input
                id="date-to"
                type="date"
                value={filters.dateTo}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, dateTo: e.target.value }))
                }
                className="h-8 px-2 rounded-md border border-[#E7ECE9] text-xs text-[#172331]"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md text-xs font-medium text-[#4A5968] hover:text-[#142235] hover:bg-[#EEF3F0] ml-auto"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </section>
      )}

      {reviews.length === 0 ? (
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-8 text-center">
          <h2 className="text-base font-semibold text-[#142235]">
            No reviews imported yet
          </h2>
          <p className="text-sm text-[#4A5968] mt-1 mb-5 max-w-md mx-auto">
            Upload a CSV of your Google reviews or paste a single review to
            analyse sentiment and draft an on-brand reply.
          </p>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#142235] text-white text-xs font-medium hover:bg-[#1E324D]"
          >
            <Plus className="w-4 h-4" />
            Import CSV or paste review
          </button>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-6 text-center text-sm text-[#4A5968]">
          No reviews match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onUpdated={handleReviewUpdated}
            />
          ))}
        </div>
      )}

      <ImportModal
        open={importOpen}
        existingHashes={existingHashes}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />
    </div>
  );
}
