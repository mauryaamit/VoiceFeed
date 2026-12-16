import { ProofShell } from "@/components/proof/ProofShell";
import { CostLogClient } from "@/components/proof/CostLogClient";
import { getSupabaseConfig } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { ApiUsageLog } from "@/types/database";

export default async function CostLogPage() {
  let logs: ApiUsageLog[] = [];
  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("api_usage_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200)
          .returns<ApiUsageLog[]>();
        logs = data ?? [];
      }
    } catch {
      logs = [];
    }
  }

  return (
    <ProofShell>
      <CostLogClient logs={logs} />
    </ProofShell>
  );
}
