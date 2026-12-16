import { describe, expect, it } from "vitest";
import { stripPiiForModel } from "@/lib/ai/pii";

describe("stripPiiForModel", () => {
  it("strips reviewer name, email, phone numbers, and handles", () => {
    const raw =
      "Hi I am Priya Sharma. Call me at +91 98765 43210 or email priya.sharma@example.com or @priyasharma_blr.";
    const cleaned = stripPiiForModel(raw, "Priya Sharma");

    expect(cleaned).not.toContain("Priya");
    expect(cleaned).not.toContain("Sharma");
    expect(cleaned).not.toContain("98765");
    expect(cleaned).not.toContain("priya.sharma@example.com");
    expect(cleaned).not.toContain("@priyasharma_blr");
    expect(cleaned).toContain("[reviewer]");
    expect(cleaned).toContain("[phone]");
    expect(cleaned).toContain("[email]");
    expect(cleaned).toContain("[handle]");
  });

  it("preserves review feedback content without PII", () => {
    const raw = "Masala dosa was crisp and coffee was hot.";
    expect(stripPiiForModel(raw, "")).toBe(raw);
  });
});
