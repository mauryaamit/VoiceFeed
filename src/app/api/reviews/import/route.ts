import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { normalizeReviewRow } from "@/lib/reviews/csv";
import type { Business } from "@/types/database";

const ImportItemSchema = z.object({
  review_text: z.string().min(1),
  rating: z.union([z.number(), z.string(), z.null()]).optional(),
  review_date: z.string().nullable().optional(),
  platform: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  reviewer_name: z.string().nullable().optional(),
});

const ImportPayloadSchema = z.object({
  reviews: z.array(ImportItemSchema).min(1).max(200),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: business } = await supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle<Pick<Business, "id">>();

    if (!business) {
      return NextResponse.json(
        { error: "Complete business onboarding first." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = ImportPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid review payload." },
        { status: 400 }
      );
    }

    const normalizedRows = [];
    const errors: string[] = [];

    for (let i = 0; i < parsed.data.reviews.length; i++) {
      const res = normalizeReviewRow(parsed.data.reviews[i]);
      if (!res.ok) {
        errors.push(`Row ${i + 1}: ${res.error}`);
      } else {
        normalizedRows.push(res.data);
      }
    }

    if (normalizedRows.length === 0) {
      return NextResponse.json(
        { error: errors[0] || "No valid reviews to import." },
        { status: 400 }
      );
    }

    const { data: existing } = await supabase
      .from("reviews")
      .select("dedup_hash")
      .eq("business_id", business.id);

    const existingHashes = new Set((existing ?? []).map((r) => r.dedup_hash));
    const batchHashes = new Set<string>();

    const toInsert = [];
    let duplicateCount = 0;

    for (const row of normalizedRows) {
      if (existingHashes.has(row.dedup_hash) || batchHashes.has(row.dedup_hash)) {
        duplicateCount++;
        continue;
      }
      batchHashes.add(row.dedup_hash);
      toInsert.push({
        business_id: business.id,
        ...row,
        analysis_status: "pending",
      });
    }

    if (toInsert.length === 0) {
      return NextResponse.json({
        inserted: [],
        insertedCount: 0,
        duplicateCount,
        errors,
      });
    }

    const { data: inserted, error: insertError } = await supabase
      .from("reviews")
      .insert(toInsert)
      .select("*");

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({
      inserted: inserted ?? [],
      insertedCount: inserted?.length ?? 0,
      duplicateCount,
      errors,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import failed." },
      { status: 500 }
    );
  }
}
