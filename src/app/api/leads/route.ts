import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const LeadSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  businessName: z.string().min(2, "Business name is required.").max(120),
  businessType: z.string().min(2).max(80),
  consentGiven: z.literal(true, {
    message: "Please confirm consent before submitting.",
  }),
  consentText: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission." },
        { status: 400 }
      );
    }

    const { isConfigured } = getSupabaseConfig();
    if (!isConfigured) {
      return NextResponse.json(
        {
          error:
            "Database is not configured yet. Set Supabase keys in .env.local to store sign-ups.",
        },
        { status: 503 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from("leads").insert({
      email: parsed.data.email.trim().toLowerCase(),
      business_name: parsed.data.businessName.trim(),
      business_type: parsed.data.businessType.trim(),
      consent_given: true,
      consent_text: parsed.data.consentText,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save sign-up." },
      { status: 500 }
    );
  }
}
