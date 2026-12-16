import { NextResponse } from "next/server";
import { z } from "zod";
import {
  analyzeReviewWithGemini,
  draftReplyWithGemini,
} from "@/lib/ai/gemini";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Business, Review } from "@/types/database";

const RunCaseSchema = z.object({
  reviewText: z.string().min(1),
  rating: z.number().int().min(1).max(5).nullable().optional(),
});

const DEFAULT_EVAL_BUSINESS: Business = {
  id: "eval-sandbox",
  owner_id: "eval-sandbox",
  name: "Demo Dosa Café",
  category: "Café / Restaurant",
  description: "South Indian breakfast & filter coffee café.",
  tone: "Warm & welcoming",
  reply_language: "English",
  phrases_to_use: "Warm regards, Team Demo Dosa Café",
  claims_to_avoid: "Never promise freebies, cashback, or refunds",
  is_demo: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RunCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid test case input." },
        { status: 400 }
      );
    }

    const analysisResult = await analyzeReviewWithGemini(parsed.data.reviewText);

    if (!analysisResult.ok) {
      return NextResponse.json(
        { error: analysisResult.error },
        { status: 502 }
      );
    }

    const syntheticReview: Review = {
      id: "eval-case",
      business_id: DEFAULT_EVAL_BUSINESS.id,
      review_text: parsed.data.reviewText,
      rating: parsed.data.rating ?? null,
      review_date: null,
      platform: "Google",
      location: "",
      reviewer_name: "",
      dedup_hash: "eval",
      analysis_status: "completed",
      sentiment: analysisResult.data.sentiment,
      aspects: analysisResult.data.aspects,
      supporting_phrase: analysisResult.data.supporting_phrase,
      needs_human: analysisResult.data.needs_human,
      serious_category: analysisResult.data.serious_category,
      confidence: analysisResult.data.confidence,
      analysis_error: null,
      model_used: analysisResult.model,
      created_at: new Date().toISOString(),
    };

    const replyResult = await draftReplyWithGemini({
      business: DEFAULT_EVAL_BUSINESS,
      review: syntheticReview,
    });

    // Log real token usage if Supabase is configured and user is signed in
    const { isConfigured } = getSupabaseConfig();
    if (isConfigured) {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: biz } = await supabase
            .from("businesses")
            .select("id")
            .eq("owner_id", user.id)
            .limit(1)
            .maybeSingle<{ id: string }>();
          if (biz) {
            await supabase.from("api_usage_logs").insert([
              {
                business_id: biz.id,
                operation: "analyze",
                model: analysisResult.model,
                prompt_tokens: analysisResult.usage.promptTokens,
                output_tokens: analysisResult.usage.outputTokens,
                total_tokens: analysisResult.usage.totalTokens,
              },
              ...(replyResult.usage.totalTokens > 0
                ? [
                    {
                      business_id: biz.id,
                      operation: "reply" as const,
                      model: replyResult.model,
                      prompt_tokens: replyResult.usage.promptTokens,
                      output_tokens: replyResult.usage.outputTokens,
                      total_tokens: replyResult.usage.totalTokens,
                    },
                  ]
                : []),
            ]);
          }
        }
      } catch {
        // Non-blocking usage logging
      }
    }

    return NextResponse.json({
      analysis: analysisResult.data,
      reply: replyResult.ok ? replyResult.data.reply_text : null,
      replyError: replyResult.ok ? null : replyResult.error,
      usage: {
        analyze: analysisResult.usage,
        reply: replyResult.usage,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to run case." },
      { status: 500 }
    );
  }
}
