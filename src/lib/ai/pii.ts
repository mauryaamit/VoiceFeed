/**
 * Strips reviewer names and contact details (emails, phone numbers, @handles)
 * before sending review text to the Gemini API.
 */
export function stripPiiForModel(
  reviewText: string,
  reviewerName?: string | null
): string {
  let cleaned = reviewText;

  // Strip email addresses
  cleaned = cleaned.replace(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    "[email]"
  );

  // Strip Indian and international phone numbers (e.g., +91 98765 43210, 9876543210, 022-12345678)
  cleaned = cleaned.replace(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?)?\d{5}[\s.-]?\d{5}\b/g,
    "[phone]"
  );
  cleaned = cleaned.replace(
    /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g,
    "[phone]"
  );

  // Strip @handles
  cleaned = cleaned.replace(/(^|\s)@[a-zA-Z0-9_.-]{2,}/g, "$1[handle]");

  // Strip explicit reviewer name if provided
  if (reviewerName && reviewerName.trim().length > 0) {
    const trimmed = reviewerName.trim();
    const tokens = trimmed
      .split(/\s+/)
      .filter((t) => t.length >= 3)
      .sort((a, b) => b.length - a.length);

    if (trimmed.length >= 3) {
      const fullPattern = new RegExp(escapeRegex(trimmed), "gi");
      cleaned = cleaned.replace(fullPattern, "[reviewer]");
    }

    for (const token of tokens) {
      const tokenPattern = new RegExp(`\\b${escapeRegex(token)}\\b`, "gi");
      cleaned = cleaned.replace(tokenPattern, "[reviewer]");
    }
  }

  return cleaned.trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
