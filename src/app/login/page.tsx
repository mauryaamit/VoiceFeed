"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { getClientOrigin, sanitizeNextPath } from "@/lib/supabase/redirect";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");
  const callbackMessage = searchParams.get("message");
  const nextPath = sanitizeNextPath(searchParams.get("next"), "/overview");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const { isConfigured } = getSupabaseConfig();

  const displayedError =
    error ||
    (callbackError
      ? callbackMessage ||
        "Email verification link is invalid or has expired. Please sign in or create a new account."
      : null);

  const isUnconfirmedError =
    displayedError?.toLowerCase().includes("not confirmed") ?? false;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendConfirmation() {
    if (!email.trim()) return;
    setResending(true);
    setNotice(null);
    try {
      const supabase = createClient();
      const emailRedirectTo = `${getClientOrigin()}/auth/callback?next=/onboarding`;
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo },
      });
      if (resendError) {
        setError(resendError.message);
        return;
      }
      setError(null);
      setNotice("A fresh confirmation link has been sent to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend email.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md bg-white border border-[#E7ECE9] rounded-lg p-6 sm:p-8">
      <Link href="/" className="inline-block mb-6">
        <Image src="/logo.svg" alt="VoiceFeed" width={140} height={28} />
      </Link>

      <h1 className="text-xl font-semibold text-[#142235] tracking-tight">
        Sign in to VoiceFeed
      </h1>
      <p className="text-sm text-[#4A5968] mt-1 mb-6">
        Manage your customer reviews and approved replies.
      </p>

      {!isConfigured && (
        <div className="mb-4 p-3 rounded-md border border-[#B45309]/30 bg-amber-50 text-xs text-[#92400E]">
          Supabase keys are not yet configured in <code>.env.local</code>.
        </div>
      )}

      {displayedError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-md border border-[#B91C1C]/30 bg-red-50 text-xs text-[#B91C1C] space-y-2"
        >
          <p>{displayedError}</p>
          {isUnconfirmedError && email.trim() && (
            <button
              type="button"
              onClick={handleResendConfirmation}
              disabled={resending}
              className="font-semibold underline hover:text-[#142235] disabled:opacity-50"
            >
              {resending ? "Resending..." : "Resend confirmation email"}
            </button>
          )}
        </div>
      )}

      {notice && (
        <div className="mb-4 p-3 rounded-md border border-[#82CDB5] bg-[#EEF3F0] text-xs text-[#287A62]">
          {notice}
        </div>
      )}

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
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@mycafe.in"
            className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-medium text-[#172331]"
            >
              Password
            </label>
            <Link
              href="/reset-password"
              className="text-xs font-medium text-[#287A62] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !isConfigured}
          className="w-full h-10 rounded-md bg-[#142235] text-white text-sm font-medium hover:bg-[#1E324D] disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-xs text-[#4A5968] mt-6 text-center">
        New to VoiceFeed?{" "}
        <Link
          href="/signup"
          className="font-medium text-[#287A62] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F7F9F8] flex flex-col justify-center px-4 py-10">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
