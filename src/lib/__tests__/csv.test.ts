import { describe, expect, it } from "vitest";
import {
  CSV_TEMPLATE_CONTENT,
  inferColumnMapping,
  parseCsvText,
  validateCsvRows,
} from "@/lib/reviews/csv";

describe("CSV parser and validator", () => {
  it("parses the built-in template and infers columns", () => {
    const parsed = parseCsvText(CSV_TEMPLATE_CONTENT);
    expect(parsed.headers).toEqual([
      "review_text",
      "rating",
      "date",
      "platform",
      "location",
      "reviewer_name",
    ]);
    expect(parsed.rows).toHaveLength(2);

    const mapping = inferColumnMapping(parsed.headers);
    expect(mapping.review_text).toBe("review_text");
    expect(mapping.rating).toBe("rating");
    expect(mapping.review_date).toBe("date");
    expect(mapping.reviewer_name).toBe("reviewer_name");
  });

  it("detects duplicates and invalid ratings", () => {
    const csv = [
      "review_text,rating,date,platform",
      '"Great filter coffee",5,2026-11-01,Google',
      '"Great filter coffee",5,2026-11-01,Google',
      '"Bad rating row",9,2026-11-02,Google',
    ].join("\n");

    const parsed = parseCsvText(csv);
    const mapping = inferColumnMapping(parsed.headers);
    const results = validateCsvRows(parsed, mapping, new Set());

    expect(results[0].valid).toBe(true);
    expect(results[1].valid).toBe(false);
    expect(results[1].isDuplicate).toBe(true);
    expect(results[2].valid).toBe(false);
    expect(results[2].error).toContain("between 1 and 5");
  });
});
