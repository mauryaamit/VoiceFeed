import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/env";
import type { Business } from "@/types/database";

export async function getAuthSession() {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return { configured: false as const, user: null, business: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true as const, user: null, business: null };
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle<Business>();

  return {
    configured: true as const,
    user,
    business: business ?? null,
  };
}

export async function requireBusinessSession() {
  const session = await getAuthSession();
  if (!session.configured) {
    return { configured: false as const, user: null, business: null };
  }
  if (!session.user) {
    redirect("/login");
  }
  if (!session.business) {
    redirect("/onboarding");
  }
  return {
    configured: true as const,
    user: session.user,
    business: session.business,
  };
}
