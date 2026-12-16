import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { draftReplyWithGemini } from "@/lib/ai/gemini";
import type { Business, Reply, Review } from "@/types/database";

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

    const { data: review } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", id)
      .maybeSingle<Review>();

    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const { data: business } = await supabase
      .from("businesses")
      .select("*")
      .eq("id", review.business_id)
      .maybeSingle<Business>();

    if (!business) {
      return NextResponse.json(
        { error: "Business not found." },
        { status: 404 }
      );
    }

    const result = await draftReplyWithGemini({ business, review });

    if (result.usage.totalTokens > 0) {
      await supabase.from("api_usage_logs").insert({
        business_id: business.id,
        operation: "reply",
        model: result.model,
        prompt_tokens: result.usage.promptTokens,
        output_tokens: result.usage.outputTokens,
        total_tokens: result.usage.totalTokens,
      });
    }

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 502 });
    }

    const { data: existingReply } = await supabase
      .from("replies")
      .select("*")
      .eq("review_id", review.id)
      .maybeSingle<Reply>();

    let savedReply: Reply | null = null;
    if (existingReply) {
      const { data: updated, error: updateError } = await supabase
        .from("replies")
        .update({
          draft_text: result.data.reply_text,
          final_text: result.data.reply_text,
          status: "draft",
          model_used: result.model,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingReply.id)
        .select("*")
        .single<Reply>();

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message },
          { status: 500 }
        );
      }
      savedReply = updated;

      await supabase.from("reply_history").insert({
        reply_id: updated.id,
        business_id: business.id,
        actor_id: user.id,
        action: "regenerated",
        previous_text: existingReply.final_text,
        new_text: result.data.reply_text,
        note: "Regenerated AI-assisted draft",
      });
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from("replies")
        .insert({
          review_id: review.id,
          business_id: business.id,
          draft_text: result.data.reply_text,
          final_text: result.data.reply_text,
          status: "draft",
          model_used: result.model,
        })
        .select("*")
        .single<Reply>();

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );
      }
      savedReply = inserted;

      await supabase.from("reply_history").insert({
        reply_id: inserted.id,
        business_id: business.id,
        actor_id: user.id,
        action: "generated",
        previous_text: null,
        new_text: result.data.reply_text,
        note: "Initial AI-assisted draft",
      });
    }

    return NextResponse.json({ reply: savedReply });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Reply drafting failed." },
      { status: 500 }
    );
  }
}
