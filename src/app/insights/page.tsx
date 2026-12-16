import { requireBusinessSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import { SupabaseNotConfigured } from "@/components/SupabaseNotConfigured";
import { computeInsights } from "@/lib/analytics/metrics";
import { InsightsWorkspace } from "@/components/insights/InsightsWorkspace";
import type { Review } from "@/types/database";

export default async function InsightsPage() {
  const session = await requireBusinessSession();
  if (!session.configured) {
    return <SupabaseNotConfigured />;
  }

  const supabase = await createClient();
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*")
    .eq("business_id", session.business.id)
    .order("created_at", { ascending: false })
    .returns<Review[]>();

  const insights = computeInsights(reviews ?? []);

  return (
    <AppShell
      businessName={session.business.name}
      isDemo={session.business.is_demo}
    >
      <InsightsWorkspace insights={insights} />
    </AppShell>
  );
}
