"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Flag,
  History,
  RefreshCw,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";
import type { Reply, ReplyHistoryItem, ReviewWithReply } from "@/types/database";

const SENTIMENT_STYLES: Record<string, string> = {
  positive: "bg-[#EEF3F0] text-[#287A62] border-[#82CDB5]",
  neutral: "bg-[#F7F9F8] text-[#4A5968] border-[#E7ECE9]",
  mixed: "bg-amber-50 text-[#B45309] border-amber-200",
  negative: "bg-red-50 text-[#B91C1C] border-red-200",
};

const REPLY_STATUS_STYLES: Record<string, string> = {
  draft: "bg-[#F7F9F8] text-[#4A5968] border-[#E7ECE9]",
  approved: "bg-[#EEF3F0] text-[#287A62] border-[#82CDB5]",
  rejected: "bg-red-50 text-[#B91C1C] border-red-200",
  posted: "bg-[#142235] text-white border-[#142235]",
};

export function ReviewCard({
  review,
  onUpdated,
}: {
  review: ReviewWithReply;
  onUpdated: (updated: ReviewWithReply) => void;
}) {
  const [analyzing, setAnalyzing] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [savingReply, setSavingReply] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftText, setDraftText] = useState(review.reply?.final_text ?? "");
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<ReplyHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  async function handleAnalyze() {
    setError(null);
    setAnalyzing(true);
    try {
      const res = await fetch(`/api/reviews/${review.id}/analyze`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.review) {
          onUpdated({ ...json.review, reply: review.reply });
        }
        setError(json.error || "Analysis failed. Please retry.");
        return;
      }
      onUpdated({ ...json.review, reply: review.reply });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleDraftReply() {
    setError(null);
    setDrafting(true);
    try {
      const res = await fetch(`/api/reviews/${review.id}/reply`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not draft reply. Please retry.");
        return;
      }
      const nextReply: Reply = json.reply;
      setDraftText(nextReply.final_text);
      onUpdated({ ...review, reply: nextReply });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not draft reply.");
    } finally {
      setDrafting(false);
    }
  }

  async function handleReplyAction(
    action: "edit" | "approve" | "reject" | "mark_posted" | "flag_wrong",
    extra?: { flag_reason?: string }
  ) {
    if (!review.reply) return;
    setError(null);
    setSavingReply(true);
    try {
      const res = await fetch(`/api/replies/${review.reply.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          final_text: draftText,
          flag_reason: extra?.flag_reason,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to update reply.");
        return;
      }
      onUpdated({ ...review, reply: json.reply });
      if (showHistory) {
        void loadHistory(review.reply.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update reply.");
    } finally {
      setSavingReply(false);
    }
  }

  async function handleCopy() {
    if (!draftText) return;
    await navigator.clipboard.writeText(draftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function loadHistory(replyId: string) {
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/replies/${replyId}`);
      const json = await res.json();
      if (res.ok) {
        setHistory(json.history ?? []);
      }
    } finally {
      setLoadingHistory(false);
    }
  }

  function toggleHistory() {
    if (!review.reply) return;
    const next = !showHistory;
    setShowHistory(next);
    if (next) {
      void loadHistory(review.reply.id);
    }
  }

  return (
    <article className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5 space-y-4">
      {/* Header metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5968]">
          {review.rating !== null && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#142235] tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#287A62] text-[#287A62]" />
              {review.rating}/5
            </span>
          )}
          <span className="font-medium text-[#172331]">
            {review.platform || "Google"}
          </span>
          {review.location && <span>· {review.location}</span>}
          {review.review_date && (
            <span className="tabular-nums">· {review.review_date}</span>
          )}
          {review.reviewer_name && (
            <span>· {review.reviewer_name}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {review.analysis_status === "completed" && review.sentiment && (
            <span
              className={`px-2 py-0.5 rounded-md text-xs font-medium border capitalize ${
                SENTIMENT_STYLES[review.sentiment] ?? SENTIMENT_STYLES.neutral
              }`}
            >
              {review.sentiment}
            </span>
          )}
          {review.needs_human && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border bg-red-50 text-[#B91C1C] border-red-200">
              <AlertTriangle className="w-3 h-3" />
              Human review required
              {review.serious_category !== "none"
                ? ` (${review.serious_category.replace("_", " ")})`
                : ""}
            </span>
          )}
        </div>
      </div>

      {/* Review Text */}
      <p className="text-sm text-[#172331] leading-relaxed whitespace-pre-wrap">
        {review.review_text}
      </p>

      {/* Analysis output or pending/failed state */}
      {review.analysis_status === "pending" && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-md bg-[#F7F9F8] border border-[#E7ECE9]">
          <span className="text-xs text-[#4A5968]">
            Not analysed yet. Reviewer name and contact details are stripped
            before sending to Gemini.
          </span>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing}
            className="h-8 px-3 rounded-md bg-[#142235] text-white text-xs font-medium hover:bg-[#1E324D] disabled:opacity-50"
          >
            {analyzing ? "Analysing..." : "Analyse review"}
          </button>
        </div>
      )}

      {review.analysis_status === "failed" && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-md bg-red-50 border border-red-200">
          <span className="text-xs text-[#B91C1C]">
            Analysis failed: {review.analysis_error || "Model output invalid."}
          </span>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#B91C1C] text-white text-xs font-medium hover:bg-red-800 disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {analyzing ? "Retrying..." : "Retry analysis"}
          </button>
        </div>
      )}

      {review.analysis_status === "completed" && (
        <div className="p-3 rounded-md bg-[#F7F9F8] border border-[#E7ECE9] space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {review.aspects.map((aspect) => (
              <span
                key={aspect}
                className="px-2 py-0.5 rounded bg-white border border-[#E7ECE9] text-xs font-medium text-[#142235]"
              >
                {aspect}
              </span>
            ))}
            {review.confidence !== null && (
              <span className="text-xs text-[#4A5968] tabular-nums ml-auto">
                Model-reported confidence (not accuracy):{" "}
                {Math.round(review.confidence * 100)}%
              </span>
            )}
          </div>
          {review.supporting_phrase && (
            <p className="text-xs text-[#4A5968]">
              Supporting phrase:{" "}
              <span className="italic text-[#172331]">
                &ldquo;{review.supporting_phrase}&rdquo;
              </span>
            </p>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-2.5 rounded-md border border-red-200 bg-red-50 text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {/* Reply drafting & human approval */}
      <div className="border-t border-[#E7ECE9] pt-4 space-y-3">
        {!review.reply ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#4A5968]">
              {review.needs_human
                ? "Flagged for human review — draft will be a careful holding reply only."
                : "Ready to draft an on-brand reply for your approval."}
            </span>
            <button
              type="button"
              onClick={handleDraftReply}
              disabled={drafting}
              className="h-9 px-3.5 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652] disabled:opacity-50"
            >
              {drafting ? "Drafting..." : "Draft reply"}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-[#EEF3F0] text-[#142235] border border-[#E7ECE9]">
                  AI-assisted draft
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-medium border capitalize ${
                    REPLY_STATUS_STYLES[review.reply.status] ??
                    REPLY_STATUS_STYLES.draft
                  }`}
                >
                  {review.reply.status}
                </span>
                {review.reply.flagged_wrong && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-[#B91C1C] border border-red-200">
                    Flagged wrong
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={toggleHistory}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5968] hover:text-[#172331]"
              >
                <History className="w-3.5 h-3.5" />
                {showHistory ? "Hide history" : "Approval history"}
              </button>
            </div>

            <textarea
              rows={3}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              aria-label="Reply draft"
              className="w-full p-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDraftReply}
                disabled={drafting || savingReply}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#172331] hover:bg-[#EEF3F0] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {drafting ? "Regenerating..." : "Regenerate"}
              </button>

              <button
                type="button"
                onClick={() => handleReplyAction("edit")}
                disabled={savingReply || draftText.trim().length === 0}
                className="h-8 px-3 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#172331] hover:bg-[#EEF3F0] disabled:opacity-50"
              >
                Save edit
              </button>

              <button
                type="button"
                onClick={() => handleReplyAction("approve")}
                disabled={savingReply || draftText.trim().length === 0}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652] disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                Approve
              </button>

              <button
                type="button"
                onClick={() => handleReplyAction("reject")}
                disabled={savingReply}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#B91C1C] hover:bg-red-50 disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!draftText}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#142235] text-white text-xs font-medium hover:bg-[#1E324D] disabled:opacity-50"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? "Copied" : "Copy"}
              </button>

              {review.reply.status === "approved" && (
                <button
                  type="button"
                  onClick={() => handleReplyAction("mark_posted")}
                  disabled={savingReply}
                  className="h-8 px-3 rounded-md border border-[#287A62] text-[#287A62] text-xs font-medium hover:bg-[#EEF3F0] disabled:opacity-50"
                >
                  Mark as posted
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  handleReplyAction("flag_wrong", {
                    flag_reason: "Flagged by owner for review",
                  })
                }
                disabled={savingReply}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md text-xs text-[#4A5968] hover:text-[#B91C1C] ml-auto"
              >
                <Flag className="w-3.5 h-3.5" />
                Flag as wrong
              </button>
            </div>

            {showHistory && (
              <div className="p-3 rounded-md bg-[#F7F9F8] border border-[#E7ECE9] space-y-2">
                <p className="text-xs font-semibold text-[#142235]">
                  Approval history
                </p>
                {loadingHistory ? (
                  <p className="text-xs text-[#4A5968]">Loading...</p>
                ) : history.length === 0 ? (
                  <p className="text-xs text-[#4A5968]">No history yet.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {history.map((item) => (
                      <li
                        key={item.id}
                        className="text-xs text-[#4A5968] flex flex-wrap justify-between gap-2"
                      >
                        <span>
                          <strong className="text-[#172331] capitalize">
                            {item.action.replace("_", " ")}
                          </strong>
                          {item.note ? ` — ${item.note}` : ""}
                        </span>
                        <span className="tabular-nums">
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
