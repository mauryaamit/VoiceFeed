import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getServerOrigin, sanitizeNextPath } from "@/lib/supabase/redirect";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = getServerOrigin(request);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = sanitizeNextPath(searchParams.get("next"), "/onboarding");
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (errorParam) {
    const msg = encodeURIComponent(
      errorDescription || "Email verification link is invalid or has expired."
    );
    return NextResponse.redirect(
      `${origin}/login?error=verification_failed&message=${msg}`
    );
  }

  try {
    const supabase = await createClient();
    let verified = false;
    let failureMessage =
      "Email verification link is invalid or has expired. Please request a new one.";

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        verified = true;
      } else {
        failureMessage = error.message;
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (!error) {
        verified = true;
      } else {
        failureMessage = error.message;
      }
    }

    if (verified) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      let target = next;
      if (user && next === "/onboarding") {
        const { data: business } = await supabase
          .from("businesses")
          .select("id")
          .eq("owner_id", user.id)
          .limit(1)
          .maybeSingle();

        if (business) {
          target = "/overview";
        }
      }

      return NextResponse.redirect(`${origin}${target}`);
    }

    return NextResponse.redirect(
      `${origin}/login?error=verification_failed&message=${encodeURIComponent(
        failureMessage
      )}`
    );
  } catch {
    return NextResponse.redirect(
      `${origin}/login?error=verification_failed&message=${encodeURIComponent(
        "Could not complete verification. Please try signing in."
      )}`
    );
  }
}
