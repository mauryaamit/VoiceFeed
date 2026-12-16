"use client";

import { useState } from "react";
import Link from "next/link";

const CONSENT_TEXT =
  "I agree to be contacted by VoiceFeed regarding early access and product updates, and I have read the Privacy Notice.";

export function LeadSignupForm() {
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("Café / Restaurant");
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          businessName,
          businessType,
          consentGiven,
          consentText: CONSENT_TEXT,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not submit form.");
        return;
      }
      setSubmitted(true);
      setEmail("");
      setBusinessName("");
      setConsentGiven(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit form.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="p-5 rounded-lg border border-[#82CDB5] bg-[#EEF3F0] text-sm text-[#287A62]">
        Thank you! Your interest and consent have been recorded. You can also{" "}
        <Link href="/signup" className="font-semibold underline">
          create your workspace now
        </Link>
        .
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E7ECE9] rounded-lg p-5 sm:p-6 space-y-4"
    >
      {error && (
        <div
          role="alert"
          className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="lead-business"
            className="block text-xs font-medium text-[#172331] mb-1"
          >
            Business name *
          </label>
          <input
            id="lead-business"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g., Filter & Roast Café"
            className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="lead-type"
            className="block text-xs font-medium text-[#172331] mb-1"
          >
            Business type
          </label>
          <select
            id="lead-type"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm"
          >
            <option value="Café / Restaurant">Café / Restaurant</option>
            <option value="Salon / Spa">Salon / Spa</option>
            <option value="Clinic / Healthcare">Clinic / Healthcare</option>
            <option value="Retail / Other">Retail / Other</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="lead-email"
          className="block text-xs font-medium text-[#172331] mb-1"
        >
          Work email *
        </label>
        <input
          id="lead-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="owner@mybusiness.in"
          className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] text-sm"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#4A5968] cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#E7ECE9] accent-[#287A62]"
        />
        <span>
          {CONSENT_TEXT}{" "}
          <Link href="/privacy" className="text-[#287A62] underline">
            Read Privacy Notice
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto h-10 px-5 rounded-md bg-[#287A62] text-white text-sm font-medium hover:bg-[#216652] disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Request early access"}
      </button>
    </form>
  );
}
