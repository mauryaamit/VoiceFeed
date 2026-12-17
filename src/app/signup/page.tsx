"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { getClientOrigin } from "@/lib/supabase/redirect";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const { isConfigured } = getSupabaseConfig();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const emailRedirectTo = `${getClientOrigin()}/auth/callback?next=/onboarding`;
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      if (data.session) {
        router.push("/onboarding");
        router.refresh();
        return;
      }

      // Supabase returns an empty identities array when the email is already registered
      // and suppresses sending a new confirmation email.
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setNotice(
          "An account with this email already exists. Sign in if you already confirmed, or resend the confirmation email below."
        );
        return;
      }

      setCooldown(60);
      setNotice(
        "Check your email (and spam folder) for a confirmation link to complete signup."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign up.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email.trim() || cooldown > 0) return;
    setError(null);
    setResending(true);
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
      setCooldown(60);
      setNotice("A fresh confirmation link has been sent to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend email.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md bg-white border border-[#E7ECE9] rounded-lg p-6 sm:p-8">
        <Link href="/" className="inline-block mb-6">
          <Image src="/logo.svg" alt="VoiceFeed" width={140} height={28} />
        </Link>

        <h1 className="text-xl font-semibold text-[#142235] tracking-tight">
          Create your VoiceFeed account
        </h1>
        <p className="text-sm text-[#4A5968] mt-1 mb-6">
          Set up your business profile in under 2 minutes.
        </p>

        {!isConfigured && (
          <div className="mb-4 p-3 rounded-md border border-[#B45309]/30 bg-amber-50 text-xs text-[#92400E]">
            Supabase keys are not yet configured in <code>.env.local</code>.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-md border border-[#B91C1C]/30 bg-red-50 text-xs text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 p-3 rounded-md border border-[#82CDB5] bg-[#EEF3F0] text-xs text-[#287A62] space-y-2">
            <p>{notice}</p>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || cooldown > 0}
              className="font-semibold underline hover:text-[#142235] disabled:opacity-50"
            >
              {resending
                ? "Resending..."
                : cooldown > 0
                ? `Resend confirmation email (${cooldown}s)`
                : "Resend confirmation email"}
            </button>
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
            <label
              htmlFor="password"
              className="block text-xs font-medium text-[#172331] mb-1.5"
            >
              Password (minimum 6 characters)
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="w-full h-10 rounded-md bg-[#287A62] text-white text-sm font-medium hover:bg-[#216652] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-xs text-[#4A5968] mt-6 text-center">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#287A62] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
