import { describe, expect, it } from "vitest";
import { getServerOrigin, sanitizeNextPath } from "@/lib/supabase/redirect";

describe("Auth redirect & origin helpers", () => {
  it("uses x-forwarded-host on Vercel production", () => {
    const req = new Request("http://internal-host/auth/callback?code=123", {
      headers: {
        "x-forwarded-host": "voicefeed.vercel.app",
        "x-forwarded-proto": "https",
      },
    });
    expect(getServerOrigin(req)).toBe("https://voicefeed.vercel.app");
  });

  it("preserves localhost origin for local development", () => {
    const req = new Request("http://localhost:3000/auth/callback?code=123");
    expect(getServerOrigin(req)).toBe("http://localhost:3000");
  });

  it("sanitizes next path and blocks open redirects", () => {
    expect(sanitizeNextPath("/onboarding")).toBe("/onboarding");
    expect(sanitizeNextPath("/overview")).toBe("/overview");
    expect(sanitizeNextPath("https://evil.com")).toBe("/onboarding");
    expect(sanitizeNextPath("//evil.com")).toBe("/onboarding");
    expect(sanitizeNextPath(null)).toBe("/onboarding");
  });
});
