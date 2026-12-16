"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { getClientOrigin } from "@/lib/supabase/redirect";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const { isConfigured } = getSupabaseConfig();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${getClientOrigin()}/auth/callback?next=/settings`,
        }
      );
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send reset link."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md bg-white border border-[#E7ECE9] rounded-lg p-6 sm:p-8">
        <Link href="/" className="inline-block mb-6">
          <Image src="/logo.svg" alt="VoiceFeed" width={140} height={28} />
        </Link>

        <h1 className="text-xl font-semibold text-[#142235] tracking-tight">
          Reset your password
        </h1>
        <p className="text-sm text-[#4A5968] mt-1 mb-6">
          Enter your email and we will send a password reset link.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-md border border-[#B91C1C]/30 bg-red-50 text-xs text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        {sent ? (
          <div className="p-4 rounded-md border border-[#82CDB5] bg-[#EEF3F0] text-sm text-[#287A62]">
            If an account exists for <strong>{email}</strong>, a reset link has
            been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-[#172331] mb-1.5"
              >
                Work email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@mycafe.in"
                className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="w-full h-10 rounded-md bg-[#142235] text-white text-sm font-medium hover:bg-[#1E324D] disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}

        <p className="text-xs text-[#4A5968] mt-6 text-center">
          <Link
            href="/login"
            className="font-medium text-[#287A62] hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
