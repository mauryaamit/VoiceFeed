import { z } from "zod";
import { REVIEW_ASPECTS } from "@/types/database";

export const AnalysisOutputSchema = z.object({
  sentiment: z.enum(["positive", "neutral", "negative", "mixed"]),
  aspects: z.array(z.enum(REVIEW_ASPECTS)).min(1),
  supporting_phrase: z.string().min(1),
  needs_human: z.boolean(),
  serious_category: z.enum([
    "none",
    "food_safety",
    "injury",
    "harassment",
    "legal_threat",
  ]),
  confidence: z.number().min(0).max(1),
});

export type AnalysisOutput = z.infer<typeof AnalysisOutputSchema>;

export const ReplyDraftSchema = z.object({
  reply_text: z.string().min(10).max(1500),
});

export type ReplyDraftOutput = z.infer<typeof ReplyDraftSchema>;
