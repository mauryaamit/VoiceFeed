import type {
  Reply,
  ReplyStatus,
  Review,
  ReviewAspect,
  ReviewWithReply,
  Sentiment,
} from "@/types/database";

export interface SentimentSlice {
  sentiment: Sentiment;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface VolumePoint {
  date: string;
  count: number;
}

export interface ThemeStat {
  aspect: ReviewAspect;
  praiseCount: number;
  complaintCount: number;
  totalCount: number;
}

export interface DashboardMetrics {
  totalReviews: number;
  averageRating: number | null;
  ratedCount: number;
  pendingReplies: number;
  flaggedHumanCount: number;
  sentimentSplit: SentimentSlice[];
  volumeOverTime: VolumePoint[];
  themeStats: ThemeStat[];
}

export interface InsightItem {
  id: string;
  aspect: ReviewAspect;
  polarity: "praise" | "complaint";
  observation: string;
  supportingCount: number;
  isPattern: boolean;
  label: "Pattern" | "Early signal (fewer than 3 reviews — not a pattern)";
  suggestedAction: string;
  supportingReviews: Review[];
}

export interface ReviewFilters {
  sentiment: Sentiment | "all";
  rating: string; // "all" | "1".."5"
  aspect: ReviewAspect | "all";
  replyStatus: "all" | "none" | ReplyStatus;
  dateFrom: string;
  dateTo: string;
  search: string;
}

const SENTIMENT_META: Record<Sentiment, { label: string; color: string }> = {
  positive: { label: "Positive", color: "#287A62" },
  neutral: { label: "Neutral", color: "#94A3B8" },
  mixed: { label: "Mixed", color: "#D97706" },
  negative: { label: "Negative", color: "#B91C1C" },
};

export function computeDashboardMetrics(
  reviews: Review[],
  replies: Reply[]
): DashboardMetrics {
  const totalReviews = reviews.length;
  const rated = reviews.filter((r) => r.rating !== null);
  const ratedCount = rated.length;
  const averageRating =
    ratedCount > 0
      ? Number(
          (
            rated.reduce((sum, r) => sum + (r.rating ?? 0), 0) / ratedCount
          ).toFixed(2)
        )
      : null;

  const doneReplyReviewIds = new Set(
    replies
      .filter((rep) => rep.status === "approved" || rep.status === "posted")
      .map((rep) => rep.review_id)
  );
  const pendingReplies = reviews.filter(
    (rev) => !doneReplyReviewIds.has(rev.id)
  ).length;

  const flaggedHumanCount = reviews.filter((r) => r.needs_human).length;

  // Sentiment split (calculated in code over analysed reviews)
  const analysed = reviews.filter(
    (r) => r.analysis_status === "completed" && r.sentiment !== null
  );
  const sentimentCounts: Record<Sentiment, number> = {
    positive: 0,
    neutral: 0,
    mixed: 0,
    negative: 0,
  };
  for (const rev of analysed) {
    if (rev.sentiment) {
      sentimentCounts[rev.sentiment]++;
    }
  }

  const analysedTotal = analysed.length;
  const sentimentSplit: SentimentSlice[] = (
    ["positive", "neutral", "mixed", "negative"] as Sentiment[]
  ).map((sentiment) => {
    const count = sentimentCounts[sentiment];
    const percentage =
      analysedTotal > 0 ? Math.round((count / analysedTotal) * 100) : 0;
    return {
      sentiment,
      label: SENTIMENT_META[sentiment].label,
      count,
      percentage,
      color: SENTIMENT_META[sentiment].color,
    };
  });

  // Volume over time
  const dateMap = new Map<string, number>();
  for (const rev of reviews) {
    const d = rev.review_date || rev.created_at.slice(0, 10);
    dateMap.set(d, (dateMap.get(d) ?? 0) + 1);
  }
  const volumeOverTime: VolumePoint[] = Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));

  // Top complaint & praise themes
  const themeMap = new Map<
    ReviewAspect,
    { praise: number; complaint: number; total: number }
  >();

  for (const rev of analysed) {
    for (const aspect of rev.aspects) {
      const entry = themeMap.get(aspect) ?? {
        praise: 0,
        complaint: 0,
        total: 0,
      };
      entry.total++;
      if (rev.sentiment === "positive") {
        entry.praise++;
      } else if (rev.sentiment === "negative" || rev.sentiment === "mixed") {
        entry.complaint++;
      }
      themeMap.set(aspect, entry);
    }
  }

  const themeStats: ThemeStat[] = Array.from(themeMap.entries())
    .map(([aspect, stats]) => ({
      aspect,
      praiseCount: stats.praise,
      complaintCount: stats.complaint,
      totalCount: stats.total,
    }))
    .sort((a, b) => b.totalCount - a.totalCount);

  return {
    totalReviews,
    averageRating,
    ratedCount,
    pendingReplies,
    flaggedHumanCount,
    sentimentSplit,
    volumeOverTime,
    themeStats,
  };
}

const SUGGESTION_TEMPLATES: Record<
  ReviewAspect,
  { praise: string; complaint: string }
> = {
  food: {
    praise:
      "Highlight your top-rated dishes on your menu board or Google Business Profile photos.",
    complaint:
      "Review kitchen prep consistency and portion/temperature checks during busy hours.",
  },
  product: {
    praise:
      "Keep current product quality standards consistent and feature popular items.",
    complaint:
      "Audit batch quality and supplier freshness for the items mentioned in these reviews.",
  },
  price: {
    praise:
      "Customers see fair pricing—maintain transparent menu/service pricing.",
    complaint:
      "Clarify portion sizes or what is included in the price to prevent bill surprises.",
  },
  value: {
    praise:
      "Reinforce what customers feel delivers strong value in your replies.",
    complaint:
      "Consider bundling popular add-ons or clearly communicating value on the menu.",
  },
  service: {
    praise:
      "Share this positive service feedback with your floor team during your weekly huddle.",
    complaint:
      "Map peak-hour handoffs so customers are acknowledged promptly on arrival.",
  },
  staff: {
    praise:
      "Recognise the staff members contributing to warm, attentive interactions.",
    complaint:
      "Coach front-desk/floor staff on calm listening and clear communication.",
  },
  delivery: {
    praise:
      "Continue using tamper-evident packaging and accurate dispatch ETAs.",
    complaint:
      "Check packaging seals and handoff delays with delivery partners.",
  },
  cleanliness: {
    praise:
      "Keep up visible hygiene routines—customers notice and trust clean spaces.",
    complaint:
      "Increase mid-shift restroom, table, and counter sanitation checks.",
  },
  ambience: {
    praise:
      "Maintain lighting, seating comfort, and music volume that guests enjoy.",
    complaint:
      "Review noise levels, seating spacing, or ventilation during peak hours.",
  },
  "waiting time": {
    praise:
      "Fast turnaround is working well—keep your queue flow steady.",
    complaint:
      "Set realistic wait-time estimates at check-in and streamline peak-hour prep.",
  },
  overall: {
    praise:
      "Thank repeat customers warmly and invite them back.",
    complaint:
      "Follow up directly on specific pain points before drafting public replies.",
  },
};

export function computeInsights(reviews: Review[]): InsightItem[] {
  const analysed = reviews.filter(
    (r) => r.analysis_status === "completed" && r.sentiment !== null
  );

  const buckets = new Map<
    string,
    { aspect: ReviewAspect; polarity: "praise" | "complaint"; reviews: Review[] }
  >();

  for (const rev of analysed) {
    const polarity: "praise" | "complaint" | null =
      rev.sentiment === "positive"
        ? "praise"
        : rev.sentiment === "negative" || rev.sentiment === "mixed"
        ? "complaint"
        : null;
    if (!polarity) continue;

    for (const aspect of rev.aspects) {
      const key = `${aspect}:${polarity}`;
      const existing = buckets.get(key) ?? {
        aspect,
        polarity,
        reviews: [],
      };
      existing.reviews.push(rev);
      buckets.set(key, existing);
    }
  }

  return Array.from(buckets.entries())
    .map(([id, bucket]) => {
      const supportingCount = bucket.reviews.length;
      const isPattern = supportingCount >= 3;
      const noun = bucket.polarity === "praise" ? "praise" : "raise concerns about";
      const observation = isPattern
        ? `Recurring pattern: ${supportingCount} reviews ${noun} ${bucket.aspect}.`
        : `Early signal: ${supportingCount} ${
            supportingCount === 1 ? "review mentions" : "reviews mention"
          } ${bucket.aspect} (${bucket.polarity}).`;

      return {
        id,
        aspect: bucket.aspect,
        polarity: bucket.polarity,
        observation,
        supportingCount,
        isPattern,
        label: isPattern
          ? ("Pattern" as const)
          : ("Early signal (fewer than 3 reviews — not a pattern)" as const),
        suggestedAction: SUGGESTION_TEMPLATES[bucket.aspect][bucket.polarity],
        supportingReviews: bucket.reviews,
      };
    })
    .sort((a, b) => b.supportingCount - a.supportingCount);
}

export function filterReviews(
  reviews: ReviewWithReply[],
  filters: ReviewFilters
): ReviewWithReply[] {
  const q = filters.search.trim().toLowerCase();

  return reviews.filter((rev) => {
    if (filters.sentiment !== "all" && rev.sentiment !== filters.sentiment) {
      return false;
    }

    if (filters.rating !== "all" && String(rev.rating ?? "") !== filters.rating) {
      return false;
    }

    if (
      filters.aspect !== "all" &&
      !rev.aspects.includes(filters.aspect)
    ) {
      return false;
    }

    if (filters.replyStatus !== "all") {
      if (filters.replyStatus === "none") {
        if (rev.reply !== null) return false;
      } else if (rev.reply?.status !== filters.replyStatus) {
        return false;
      }
    }

    const revDate = rev.review_date || rev.created_at.slice(0, 10);
    if (filters.dateFrom && revDate < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && revDate > filters.dateTo) {
      return false;
    }

    if (q) {
      const haystack = [
        rev.review_text,
        rev.supporting_phrase ?? "",
        rev.location,
        rev.reviewer_name,
        rev.platform,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}
