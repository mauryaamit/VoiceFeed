export type ReplyLanguage = "English" | "Hindi" | "Hinglish";

export type Sentiment = "positive" | "neutral" | "negative" | "mixed";

export const REVIEW_ASPECTS = [
  "food",
  "product",
  "price",
  "value",
  "service",
  "staff",
  "delivery",
  "cleanliness",
  "ambience",
  "waiting time",
  "overall",
] as const;

export type ReviewAspect = (typeof REVIEW_ASPECTS)[number];

export type SeriousCategory =
  | "none"
  | "food_safety"
  | "injury"
  | "harassment"
  | "legal_threat";

export type AnalysisStatus = "pending" | "completed" | "failed";

export type ReplyStatus = "draft" | "approved" | "rejected" | "posted";

export type ReplyAction =
  | "generated"
  | "regenerated"
  | "edited"
  | "approved"
  | "rejected"
  | "marked_posted"
  | "flagged_wrong";

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  category: string;
  description: string;
  tone: string;
  reply_language: ReplyLanguage;
  phrases_to_use: string;
  claims_to_avoid: string;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  business_id: string;
  review_text: string;
  rating: number | null;
  review_date: string | null;
  platform: string;
  location: string;
  reviewer_name: string;
  dedup_hash: string;
  analysis_status: AnalysisStatus;
  sentiment: Sentiment | null;
  aspects: ReviewAspect[];
  supporting_phrase: string | null;
  needs_human: boolean;
  serious_category: SeriousCategory;
  confidence: number | null;
  analysis_error: string | null;
  model_used: string | null;
  created_at: string;
}

export interface Reply {
  id: string;
  review_id: string;
  business_id: string;
  draft_text: string;
  final_text: string;
  status: ReplyStatus;
  flagged_wrong: boolean;
  flag_reason: string;
  model_used: string;
  created_at: string;
  updated_at: string;
}

export interface ReplyHistoryItem {
  id: string;
  reply_id: string;
  business_id: string;
  actor_id: string | null;
  action: ReplyAction;
  previous_text: string | null;
  new_text: string | null;
  note: string;
  created_at: string;
}

export interface ReviewWithReply extends Review {
  reply: Reply | null;
}

export interface ApiUsageLog {
  id: string;
  business_id: string;
  operation: "analyze" | "reply";
  model: string;
  prompt_tokens: number;
  output_tokens: number;
  total_tokens: number;
  created_at: string;
}
