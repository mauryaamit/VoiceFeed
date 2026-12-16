import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeReviewWithGemini } from "@/lib/ai/gemini";
import type { Review } from "@/types/database";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: review, error: fetchError } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", id)
      .maybeSingle<Review>();

    if (fetchError || !review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const result = await analyzeReviewWithGemini(
      review.review_text,
      review.reviewer_name
    );

    if (result.usage.totalTokens > 0) {
      await supabase.from("api_usage_logs").insert({
        business_id: review.business_id,
        operation: "analyze",
        model: result.model,
        prompt_tokens: result.usage.promptTokens,
        output_tokens: result.usage.outputTokens,
        total_tokens: result.usage.totalTokens,
      });
    }

    if (!result.ok) {
      const { data: failedReview } = await supabase
        .from("reviews")
        .update({
          analysis_status: "failed",
          analysis_error: result.error,
          model_used: result.model,
        })
        .eq("id", review.id)
        .select("*")
        .single<Review>();

      return NextResponse.json(
        { error: result.error, review: failedReview },
        { status: 502 }
      );
    }

    const { data: updatedReview, error: updateError } = await supabase
      .from("reviews")
      .update({
        analysis_status: "completed",
        sentiment: result.data.sentiment,
        aspects: result.data.aspects,
        supporting_phrase: result.data.supporting_phrase,
        needs_human: result.data.needs_human,
        serious_category: result.data.serious_category,
        confidence: result.data.confidence,
        analysis_error: null,
        model_used: result.model,
      })
      .eq("id", review.id)
      .select("*")
      .single<Review>();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ review: updatedReview });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed." },
      { status: 500 }
    );
  }
}
