import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Reply, ReplyHistoryItem } from "@/types/database";

const PatchReplySchema = z.object({
  action: z.enum(["edit", "approve", "reject", "mark_posted", "flag_wrong"]),
  final_text: z.string().min(1).max(2000).optional(),
  flag_reason: z.string().max(500).optional(),
});

export async function GET(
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

    const { data: history, error } = await supabase
      .from("reply_history")
      .select("*")
      .eq("reply_id", id)
      .order("created_at", { ascending: false })
      .returns<ReplyHistoryItem[]>();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ history: history ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load history." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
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

    const body = await request.json();
    const parsed = PatchReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const { data: existing } = await supabase
      .from("replies")
      .select("*")
      .eq("id", id)
      .maybeSingle<Reply>();

    if (!existing) {
      return NextResponse.json({ error: "Reply not found." }, { status: 404 });
    }

    const { action, final_text, flag_reason } = parsed.data;
    const updates: Partial<Reply> = { updated_at: new Date().toISOString() };
    let historyAction: ReplyHistoryItem["action"] = "edited";
    let note = "";

    if (action === "edit") {
      if (!final_text) {
        return NextResponse.json(
          { error: "Reply text cannot be empty." },
          { status: 400 }
        );
      }
      updates.final_text = final_text.trim();
      historyAction = "edited";
      note = "Edited by owner";
    } else if (action === "approve") {
      if (final_text) {
        updates.final_text = final_text.trim();
      }
      updates.status = "approved";
      historyAction = "approved";
      note = "Approved for manual posting";
    } else if (action === "reject") {
      updates.status = "rejected";
      historyAction = "rejected";
      note = "Rejected by owner";
    } else if (action === "mark_posted") {
      updates.status = "posted";
      historyAction = "marked_posted";
      note = "Marked as posted manually";
    } else if (action === "flag_wrong") {
      updates.flagged_wrong = true;
      updates.flag_reason = flag_reason?.trim() || "Flagged by owner";
      historyAction = "flagged_wrong";
      note = updates.flag_reason;
    }

    const { data: updated, error: updateError } = await supabase
      .from("replies")
      .update(updates)
      .eq("id", existing.id)
      .select("*")
      .single<Reply>();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    await supabase.from("reply_history").insert({
      reply_id: existing.id,
      business_id: existing.business_id,
      actor_id: user.id,
      action: historyAction,
      previous_text: existing.final_text,
      new_text: updated.final_text,
      note,
    });

    return NextResponse.json({ reply: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update reply." },
      { status: 500 }
    );
  }
}
