import crypto from "node:crypto";

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

export interface ColumnMapping {
  review_text: string;
  rating?: string;
  review_date?: string;
  platform?: string;
  location?: string;
  reviewer_name?: string;
}

export interface NormalizedReviewInput {
  review_text: string;
  rating: number | null;
  review_date: string | null;
  platform: string;
  location: string;
  reviewer_name: string;
  dedup_hash: string;
}

export interface RowValidationResult {
  rowIndex: number;
  valid: boolean;
  error?: string;
  isDuplicate?: boolean;
  data?: NormalizedReviewInput;
}

export const CSV_TEMPLATE_CONTENT = [
  "review_text,rating,date,platform,location,reviewer_name",
  '"The masala dosa was crisp and filter coffee was hot, though waiting took 20 mins on Sunday.",4,2026-11-12,Google,Indiranagar,Aarav S.',
  '"Clean clinic and polite reception staff. Doctor explained everything clearly.",5,2026-11-15,Google,Bandra,Priya M.',
].join("\n");

/**
 * RFC-4180 style CSV parser supporting quoted values, escaped quotes, and CRLF/LF.
 */
export function parseCsvText(rawText: string): ParsedCsv {
  const text = rawText.replace(/^\uFEFF/, "").trim();
  if (!text) {
    return { headers: [], rows: [] };
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += ch;
      }
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  if (rows.length === 0) {
    return { headers: [], rows: [] };
  }

  const [headers, ...dataRows] = rows;
  return { headers, rows: dataRows };
}

export function inferColumnMapping(headers: string[]): ColumnMapping {
  const find = (candidates: string[]) =>
    headers.find((h) =>
      candidates.some((c) => h.toLowerCase().replace(/[^a-z0-9]/g, "").includes(c))
    ) || "";

  return {
    review_text: find(["reviewtext", "review", "comment", "feedback", "text", "body"]),
    rating: find(["rating", "stars", "score"]) || undefined,
    review_date: find(["date", "created", "time"]) || undefined,
    platform: find(["platform", "source", "channel"]) || undefined,
    location: find(["location", "branch", "city", "outlet"]) || undefined,
    reviewer_name: find(["reviewer", "author", "customer", "name"]) || undefined,
  };
}

export function computeDedupHash(
  reviewText: string,
  reviewDate: string | null,
  platform: string
): string {
  const normalized = [
    reviewText.trim().toLowerCase().replace(/\s+/g, " "),
    reviewDate || "",
    platform.trim().toLowerCase(),
  ].join("|");
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 32);
}

export function normalizeReviewRow(params: {
  review_text: string;
  rating?: string | number | null;
  review_date?: string | null;
  platform?: string | null;
  location?: string | null;
  reviewer_name?: string | null;
}): { ok: true; data: NormalizedReviewInput } | { ok: false; error: string } {
  const text = params.review_text?.trim() || "";
  if (text.length < 2) {
    return { ok: false, error: "Review text is required (at least 2 characters)." };
  }

  let rating: number | null = null;
  if (
    params.rating !== undefined &&
    params.rating !== null &&
    String(params.rating).trim() !== ""
  ) {
    const parsed = Number(String(params.rating).trim());
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      return { ok: false, error: "Rating must be an integer between 1 and 5." };
    }
    rating = parsed;
  }

  let reviewDate: string | null = null;
  if (params.review_date && params.review_date.trim() !== "") {
    const raw = params.review_date.trim();
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      return { ok: false, error: `Invalid date "${raw}". Use YYYY-MM-DD.` };
    }
    reviewDate = d.toISOString().slice(0, 10);
  }

  const platform = params.platform?.trim() || "Google";
  const location = params.location?.trim() || "";
  const reviewerName = params.reviewer_name?.trim() || "";
  const dedupHash = computeDedupHash(text, reviewDate, platform);

  return {
    ok: true,
    data: {
      review_text: text,
      rating,
      review_date: reviewDate,
      platform,
      location,
      reviewer_name: reviewerName,
      dedup_hash: dedupHash,
    },
  };
}

export function validateCsvRows(
  parsed: ParsedCsv,
  mapping: ColumnMapping,
  existingHashes: Set<string>
): RowValidationResult[] {
  const indexOf = (col?: string) => (col ? parsed.headers.indexOf(col) : -1);
  const idxText = indexOf(mapping.review_text);
  const idxRating = indexOf(mapping.rating);
  const idxDate = indexOf(mapping.review_date);
  const idxPlatform = indexOf(mapping.platform);
  const idxLocation = indexOf(mapping.location);
  const idxReviewer = indexOf(mapping.reviewer_name);

  const seenInBatch = new Set<string>();

  return parsed.rows.map((row, i) => {
    const res = normalizeReviewRow({
      review_text: idxText >= 0 ? row[idxText] || "" : "",
      rating: idxRating >= 0 ? row[idxRating] : undefined,
      review_date: idxDate >= 0 ? row[idxDate] : undefined,
      platform: idxPlatform >= 0 ? row[idxPlatform] : undefined,
      location: idxLocation >= 0 ? row[idxLocation] : undefined,
      reviewer_name: idxReviewer >= 0 ? row[idxReviewer] : undefined,
    });

    if (!res.ok) {
      return { rowIndex: i + 1, valid: false, error: res.error };
    }

    const hash = res.data.dedup_hash;
    if (existingHashes.has(hash) || seenInBatch.has(hash)) {
      return {
        rowIndex: i + 1,
        valid: false,
        isDuplicate: true,
        error: "Duplicate review detected.",
        data: res.data,
      };
    }

    seenInBatch.add(hash);
    return { rowIndex: i + 1, valid: true, data: res.data };
  });
}
