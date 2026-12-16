import type {
  Business,
  Reply,
  ReviewAspect,
  ReviewWithReply,
  Sentiment,
} from "@/types/database";

export const DEMO_BUSINESS: Business = {
  id: "demo-dosa-cafe",
  owner_id: "demo-owner",
  name: "Demo Dosa Café (Illustrative)",
  category: "Café / Restaurant",
  description:
    "Fictional South Indian breakfast & filter coffee café in Indiranagar.",
  tone: "Warm & welcoming",
  reply_language: "English",
  phrases_to_use: "Warm regards, Team Demo Dosa Café",
  claims_to_avoid: "Never promise freebies, refunds, or discounts",
  is_demo: true,
  created_at: "2026-11-01T08:00:00Z",
  updated_at: "2026-11-01T08:00:00Z",
};

interface RawDemoItem {
  text: string;
  rating: number;
  date: string;
  sentiment: Sentiment;
  aspects: ReviewAspect[];
  phrase: string;
  needsHuman?: boolean;
  seriousCategory?: "none" | "food_safety";
  draftReply?: string;
  replyStatus?: "draft" | "approved" | "posted";
}

const RAW_DEMO_ITEMS: RawDemoItem[] = [
  { text: "Crisp masala dosa and strong filter coffee. Best breakfast spot in Indiranagar!", rating: 5, date: "2026-11-01", sentiment: "positive", aspects: ["food"], phrase: "Crisp masala dosa and strong filter coffee", draftReply: "Thank you for visiting Demo Dosa Café! We are glad you enjoyed the masala dosa and filter coffee. Warm regards, Team Demo Dosa Café.", replyStatus: "posted" },
  { text: "Idli was soft and sambar tasted homemade. Quick counter service.", rating: 5, date: "2026-11-02", sentiment: "positive", aspects: ["food", "service"], phrase: "Idli was soft and sambar tasted homemade", draftReply: "Thank you for your kind words! Glad our idli, sambar, and quick service made your morning. Warm regards, Team Demo Dosa Café.", replyStatus: "approved" },
  { text: "Sunday morning wait was 25 minutes, though the ghee roast made up for it.", rating: 4, date: "2026-11-03", sentiment: "mixed", aspects: ["waiting time", "food"], phrase: "Sunday morning wait was 25 minutes", draftReply: "Thank you for your patience on Sunday morning! We are glad you enjoyed the ghee roast and are working on smoother weekend seating." },
  { text: "Clean tables and polite staff even during the 9am rush.", rating: 5, date: "2026-11-04", sentiment: "positive", aspects: ["cleanliness", "staff"], phrase: "Clean tables and polite staff" },
  { text: "Filter coffee was lukewarm today. Usually it is piping hot.", rating: 3, date: "2026-11-05", sentiment: "mixed", aspects: ["food"], phrase: "Filter coffee was lukewarm today" },
  { text: "Great value breakfast combo for ₹180. Filling and fresh.", rating: 5, date: "2026-11-06", sentiment: "positive", aspects: ["value", "price", "food"], phrase: "Great value breakfast combo for ₹180" },
  { text: "Waited 30 minutes for two plain dosas. Kitchen seemed overwhelmed.", rating: 2, date: "2026-11-07", sentiment: "negative", aspects: ["waiting time", "service"], phrase: "Waited 30 minutes for two plain dosas" },
  { text: "Calm ambience with soft Carnatic music, great for a quiet morning.", rating: 5, date: "2026-11-08", sentiment: "positive", aspects: ["ambience"], phrase: "Calm ambience with soft Carnatic music" },
  { text: "Rava dosa was too oily and chutney felt watery.", rating: 2, date: "2026-11-09", sentiment: "negative", aspects: ["food"], phrase: "Rava dosa was too oily" },
  { text: "Staff smiled and helped us find a corner table for my elderly parents.", rating: 5, date: "2026-11-10", sentiment: "positive", aspects: ["staff", "service"], phrase: "helped us find a corner table" },
  { text: "Delivery order arrived 40 minutes late and sambar leaked in the bag.", rating: 2, date: "2026-11-11", sentiment: "negative", aspects: ["delivery"], phrase: "arrived 40 minutes late and sambar leaked" },
  { text: "Podi idli is a must-try! Very clean open kitchen.", rating: 5, date: "2026-11-12", sentiment: "positive", aspects: ["food", "cleanliness"], phrase: "Podi idli is a must-try! Very clean open kitchen" },
  { text: "Okayish experience. Nothing bad, nothing special.", rating: 3, date: "2026-11-13", sentiment: "neutral", aspects: ["overall"], phrase: "Okayish experience" },
  { text: "Seating is a bit cramped when all tables are full.", rating: 3, date: "2026-11-14", sentiment: "mixed", aspects: ["ambience"], phrase: "Seating is a bit cramped" },
  { text: "Bhai filter coffee ekdum mast thi, par Sunday ko waiting thodi zyada thi.", rating: 4, date: "2026-11-15", sentiment: "mixed", aspects: ["food", "waiting time"], phrase: "filter coffee ekdum mast thi" },
  { text: "Medu vada was super crispy outside and fluffy inside.", rating: 5, date: "2026-11-16", sentiment: "positive", aspects: ["food"], phrase: "Medu vada was super crispy" },
  { text: "Washroom needed cleaning around 11am.", rating: 2, date: "2026-11-17", sentiment: "negative", aspects: ["cleanliness"], phrase: "Washroom needed cleaning" },
  { text: "Prices are very reasonable compared to other cafes in the area.", rating: 5, date: "2026-11-18", sentiment: "positive", aspects: ["price", "value"], phrase: "Prices are very reasonable" },
  { text: "Cashier seemed distracted and forgot to add extra chutney we paid for.", rating: 2, date: "2026-11-19", sentiment: "negative", aspects: ["staff", "service"], phrase: "forgot to add extra chutney" },
  { text: "Fresh coconut chutney and authentic Karnataka-style sambar.", rating: 5, date: "2026-11-20", sentiment: "positive", aspects: ["food"], phrase: "Fresh coconut chutney" },
  { text: "Waiting time of 20 mins on a weekday morning was unexpected.", rating: 3, date: "2026-11-21", sentiment: "negative", aspects: ["waiting time"], phrase: "Waiting time of 20 mins" },
  { text: "Love the steel tumbler filter coffee! Always consistent.", rating: 5, date: "2026-11-22", sentiment: "positive", aspects: ["food"], phrase: "Always consistent" },
  { text: "Delivery packaging was neat and food stayed hot.", rating: 5, date: "2026-11-23", sentiment: "positive", aspects: ["delivery", "food"], phrase: "packaging was neat and food stayed hot" },
  { text: "Found a small piece of plastic wrapper in my parcel chutney. Very concerning.", rating: 1, date: "2026-11-24", sentiment: "negative", aspects: ["food", "cleanliness"], phrase: "piece of plastic wrapper in my parcel chutney", needsHuman: true, seriousCategory: "food_safety", draftReply: "Thank you for bringing this to our attention. We take food safety very seriously and would like to look into this directly. Please reach out to our café manager at your convenience so we can follow up." },
  { text: "Friendly team, quick billing, and great pongal on weekends.", rating: 5, date: "2026-11-25", sentiment: "positive", aspects: ["staff", "service", "food"], phrase: "Friendly team, quick billing" },
  { text: "Set dosa was slightly undercooked in the center.", rating: 2, date: "2026-11-26", sentiment: "negative", aspects: ["food"], phrase: "slightly undercooked in the center" },
  { text: "Bright, airy space. Nice place to read the paper with coffee.", rating: 5, date: "2026-11-27", sentiment: "positive", aspects: ["ambience", "food"], phrase: "Bright, airy space" },
  { text: "Good breakfast, though ₹60 for a single extra vada feels steep.", rating: 4, date: "2026-11-28", sentiment: "mixed", aspects: ["food", "price"], phrase: "₹60 for a single extra vada feels steep" },
  { text: "Visited yesterday.", rating: 4, date: "2026-11-29", sentiment: "neutral", aspects: ["overall"], phrase: "Visited yesterday" },
  { text: "Staff handled a crowded morning gracefully without any chaos.", rating: 5, date: "2026-11-30", sentiment: "positive", aspects: ["staff", "service"], phrase: "handled a crowded morning gracefully" },
  { text: "Bisi bele bath was comforting and well-spiced.", rating: 5, date: "2026-12-01", sentiment: "positive", aspects: ["food"], phrase: "comforting and well-spiced" },
  { text: "Had to wait 25 minutes even though there were empty tables—needs better seating coordination.", rating: 2, date: "2026-12-02", sentiment: "negative", aspects: ["waiting time", "service"], phrase: "needs better seating coordination" },
  { text: "Clean counters and hygienic serving area.", rating: 5, date: "2026-12-03", sentiment: "positive", aspects: ["cleanliness"], phrase: "Clean counters and hygienic serving area" },
  { text: "Tea was average, stick to the filter coffee here.", rating: 3, date: "2026-12-04", sentiment: "mixed", aspects: ["food"], phrase: "stick to the filter coffee" },
  { text: "Honest pricing and generous sambar refills.", rating: 5, date: "2026-12-05", sentiment: "positive", aspects: ["price", "value", "food"], phrase: "Honest pricing and generous sambar refills" },
  { text: "Noise level gets quite loud near the kitchen pass.", rating: 3, date: "2026-12-06", sentiment: "mixed", aspects: ["ambience"], phrase: "Noise level gets quite loud" },
  { text: "Neer dosa and stew were light and delicious.", rating: 5, date: "2026-12-07", sentiment: "positive", aspects: ["food"], phrase: "light and delicious" },
  { text: "Staff forgot my takeaway order for 15 minutes until I asked.", rating: 2, date: "2026-12-08", sentiment: "negative", aspects: ["staff", "waiting time", "service"], phrase: "forgot my takeaway order for 15 minutes" },
  { text: "Consistently good South Indian tiffin at fair rates.", rating: 5, date: "2026-12-09", sentiment: "positive", aspects: ["food", "value"], phrase: "Consistently good South Indian tiffin" },
  { text: "Quick morning coffee stop before work. Never disappoints.", rating: 5, date: "2026-12-10", sentiment: "positive", aspects: ["food", "service"], phrase: "Never disappoints" },
];

export function createDemoReviews(): ReviewWithReply[] {
  return RAW_DEMO_ITEMS.map((item, i) => {
    const id = `demo-rev-${String(i + 1).padStart(2, "0")}`;
    const reply: Reply | null = item.draftReply
      ? {
          id: `demo-rep-${String(i + 1).padStart(2, "0")}`,
          review_id: id,
          business_id: DEMO_BUSINESS.id,
          draft_text: item.draftReply,
          final_text: item.draftReply,
          status: item.replyStatus ?? "draft",
          flagged_wrong: false,
          flag_reason: "",
          model_used: "illustrative-demo",
          created_at: `${item.date}T10:30:00Z`,
          updated_at: `${item.date}T10:30:00Z`,
        }
      : null;

    return {
      id,
      business_id: DEMO_BUSINESS.id,
      review_text: item.text,
      rating: item.rating,
      review_date: item.date,
      platform: "Google",
      location: "Indiranagar (Demo)",
      reviewer_name: "",
      dedup_hash: `demo-hash-${i + 1}`,
      analysis_status: "completed",
      sentiment: item.sentiment,
      aspects: item.aspects,
      supporting_phrase: item.phrase,
      needs_human: item.needsHuman ?? false,
      serious_category: item.seriousCategory ?? "none",
      confidence: 0.91,
      analysis_error: null,
      model_used: "illustrative-demo",
      created_at: `${item.date}T10:00:00Z`,
      reply,
    };
  });
}
