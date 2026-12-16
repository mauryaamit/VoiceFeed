"use client";

import { useMemo, useState } from "react";
import { Upload, FileText, X, Download, AlertTriangle } from "lucide-react";
import {
  CSV_TEMPLATE_CONTENT,
  inferColumnMapping,
  parseCsvText,
  validateCsvRows,
  type ColumnMapping,
  type ParsedCsv,
} from "@/lib/reviews/csv";
import type { ReviewWithReply } from "@/types/database";

export function ImportModal({
  open,
  existingHashes,
  onClose,
  onImported,
}: {
  open: boolean;
  existingHashes: Set<string>;
  onClose: () => void;
  onImported: (reviews: ReviewWithReply[]) => void;
}) {
  const [tab, setTab] = useState<"csv" | "paste">("csv");

  // CSV state
  const [parsedCsv, setParsedCsv] = useState<ParsedCsv | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({ review_text: "" });
  const [fileName, setFileName] = useState<string>("");

  // Paste state
  const [pasteText, setPasteText] = useState("");
  const [pasteRating, setPasteRating] = useState<string>("5");
  const [pasteDate, setPasteDate] = useState("");
  const [pastePlatform, setPastePlatform] = useState("Google");
  const [pasteLocation, setPasteLocation] = useState("");
  const [pasteReviewer, setPasteReviewer] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);

  const validationResults = useMemo(() => {
    if (!parsedCsv || parsedCsv.rows.length === 0) return [];
    return validateCsvRows(parsedCsv, mapping, existingHashes);
  }, [parsedCsv, mapping, existingHashes]);

  const validRows = useMemo(
    () => validationResults.filter((r) => r.valid && r.data),
    [validationResults]
  );
  const duplicateRows = useMemo(
    () => validationResults.filter((r) => r.isDuplicate),
    [validationResults]
  );
  const invalidRows = useMemo(
    () => validationResults.filter((r) => !r.valid && !r.isDuplicate),
    [validationResults]
  );

  if (!open) return null;

  function handleDownloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "voicefeed-reviews-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSummary(null);
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseCsvText(text);
    if (parsed.headers.length === 0 || parsed.rows.length === 0) {
      setError("The CSV file appears empty or has no data rows.");
      setParsedCsv(null);
      return;
    }
    setParsedCsv(parsed);
    setMapping(inferColumnMapping(parsed.headers));
  }

  async function handleCsvImport() {
    if (validRows.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviews: validRows.map((r) => r.data),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Import failed.");
        return;
      }
      const created: ReviewWithReply[] = (json.inserted ?? []).map(
        (rev: ReviewWithReply) => ({ ...rev, reply: null })
      );
      onImported(created);
      setSummary(
        `Imported ${json.insertedCount} review(s). Skipped ${json.duplicateCount} duplicate(s).`
      );
      if (created.length > 0) {
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasteImport(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviews: [
            {
              review_text: pasteText,
              rating: pasteRating ? Number(pasteRating) : null,
              review_date: pasteDate || null,
              platform: pastePlatform || "Google",
              location: pasteLocation,
              reviewer_name: pasteReviewer,
            },
          ],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not add review.");
        return;
      }
      if (json.insertedCount === 0 && json.duplicateCount > 0) {
        setError("This review is already in your workspace (duplicate).");
        return;
      }
      const created: ReviewWithReply[] = (json.inserted ?? []).map(
        (rev: ReviewWithReply) => ({ ...rev, reply: null })
      );
      onImported(created);
      setPasteText("");
      setPasteLocation("");
      setPasteReviewer("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import reviews"
      className="fixed inset-0 z-50 bg-[#142235]/40 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E7ECE9] rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7ECE9]">
          <h2 className="text-base font-semibold text-[#142235]">
            Add customer reviews
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#4A5968] hover:bg-[#EEF3F0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-4 flex gap-2 border-b border-[#E7ECE9]">
          <button
            type="button"
            onClick={() => {
              setTab("csv");
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 -mb-px ${
              tab === "csv"
                ? "border-[#142235] text-[#142235]"
                : "border-transparent text-[#4A5968] hover:text-[#172331]"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("paste");
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 -mb-px ${
              tab === "paste"
                ? "border-[#142235] text-[#142235]"
                : "border-transparent text-[#4A5968] hover:text-[#172331]"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Paste one review
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-md border border-[#B91C1C]/30 bg-red-50 text-xs text-[#B91C1C] flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {summary && (
            <div className="p-3 rounded-md border border-[#82CDB5] bg-[#EEF3F0] text-xs text-[#287A62]">
              {summary}
            </div>
          )}

          {tab === "csv" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F7F9F8] border border-[#E7ECE9] rounded-md p-3">
                <p className="text-xs text-[#4A5968]">
                  Need a starting format? Download the sample CSV template.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E7ECE9] bg-white text-[#142235] hover:bg-[#EEF3F0]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Template CSV
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172331] mb-1.5">
                  Choose CSV file
                </label>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-[#4A5968] file:mr-3 file:py-2 file:px-3 file:rounded-md file:border file:border-[#E7ECE9] file:text-xs file:font-medium file:bg-white file:text-[#142235] hover:file:bg-[#EEF3F0]"
                />
                {fileName && (
                  <p className="text-xs text-[#4A5968] mt-1">
                    Loaded: <span className="font-medium">{fileName}</span>
                  </p>
                )}
              </div>

              {parsedCsv && (
                <>
                  <div className="border-t border-[#E7ECE9] pt-4">
                    <h3 className="text-xs font-semibold text-[#142235] mb-3">
                      Column mapping
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(
                        [
                          ["review_text", "Review text (required) *"],
                          ["rating", "Rating (1–5)"],
                          ["review_date", "Date"],
                          ["platform", "Platform"],
                          ["location", "Location"],
                          ["reviewer_name", "Reviewer name (never sent to AI)"],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-xs text-[#4A5968] mb-1">
                            {label}
                          </label>
                          <select
                            value={mapping[field] || ""}
                            onChange={(e) =>
                              setMapping((prev) => ({
                                ...prev,
                                [field]: e.target.value || undefined,
                              }))
                            }
                            className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs text-[#172331]"
                          >
                            <option value="">-- Not mapped --</option>
                            {parsedCsv.headers.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="p-2.5 rounded-md bg-[#EEF3F0] border border-[#82CDB5]">
                      <p className="text-xs text-[#4A5968]">Ready</p>
                      <p className="text-base font-semibold text-[#287A62] tabular-nums">
                        {validRows.length}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-md bg-[#F7F9F8] border border-[#E7ECE9]">
                      <p className="text-xs text-[#4A5968]">Duplicates</p>
                      <p className="text-base font-semibold text-[#142235] tabular-nums">
                        {duplicateRows.length}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-md bg-[#F7F9F8] border border-[#E7ECE9]">
                      <p className="text-xs text-[#4A5968]">Invalid</p>
                      <p className="text-base font-semibold text-[#B91C1C] tabular-nums">
                        {invalidRows.length}
                      </p>
                    </div>
                  </div>

                  {validationResults.length > 0 && (
                    <div className="border border-[#E7ECE9] rounded-md overflow-hidden">
                      <div className="bg-[#F7F9F8] px-3 py-2 text-xs font-medium text-[#4A5968] border-b border-[#E7ECE9]">
                        Preview (first {Math.min(5, validationResults.length)} rows)
                      </div>
                      <div className="divide-y divide-[#E7ECE9]">
                        {validationResults.slice(0, 5).map((r) => (
                          <div
                            key={r.rowIndex}
                            className="px-3 py-2 text-xs flex items-start justify-between gap-3"
                          >
                            <p className="text-[#172331] line-clamp-2 flex-1">
                              {r.data?.review_text || "(empty)"}
                            </p>
                            <span
                              className={`shrink-0 px-2 py-0.5 rounded font-medium ${
                                r.valid
                                  ? "bg-[#EEF3F0] text-[#287A62]"
                                  : r.isDuplicate
                                  ? "bg-[#F7F9F8] text-[#4A5968]"
                                  : "bg-red-50 text-[#B91C1C]"
                              }`}
                            >
                              {r.valid
                                ? "Valid"
                                : r.isDuplicate
                                ? "Duplicate"
                                : r.error}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="h-9 px-3 rounded-md border border-[#E7ECE9] text-xs font-medium text-[#172331] hover:bg-[#EEF3F0]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={submitting || validRows.length === 0}
                      onClick={handleCsvImport}
                      className="h-9 px-4 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652] disabled:opacity-50"
                    >
                      {submitting
                        ? "Importing..."
                        : `Import ${validRows.length} review${validRows.length === 1 ? "" : "s"}`}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <form onSubmit={handlePasteImport} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#172331] mb-1">
                  Review text *
                </label>
                <textarea
                  required
                  rows={3}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste the customer review here..."
                  className="w-full p-2.5 rounded-md border border-[#E7ECE9] text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#4A5968] mb-1">
                    Rating
                  </label>
                  <select
                    value={pasteRating}
                    onChange={(e) => setPasteRating(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
                  >
                    <option value="">No rating</option>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} star{n === 1 ? "" : "s"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#4A5968] mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={pasteDate}
                    onChange={(e) => setPasteDate(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs text-[#4A5968] mb-1">
                    Platform
                  </label>
                  <input
                    value={pastePlatform}
                    onChange={(e) => setPastePlatform(e.target.value)}
                    placeholder="Google"
                    className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#4A5968] mb-1">
                    Location (optional)
                  </label>
                  <input
                    value={pasteLocation}
                    onChange={(e) => setPasteLocation(e.target.value)}
                    placeholder="Indiranagar"
                    className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A5968] mb-1">
                    Reviewer name (optional, stripped before AI)
                  </label>
                  <input
                    value={pasteReviewer}
                    onChange={(e) => setPasteReviewer(e.target.value)}
                    placeholder="Rohan K."
                    className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] bg-white text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 px-3 rounded-md border border-[#E7ECE9] text-xs font-medium text-[#172331]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652] disabled:opacity-50"
                >
                  {submitting ? "Adding..." : "Add review"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
