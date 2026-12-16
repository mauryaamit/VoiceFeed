import Link from "next/link";
import { requireBusinessSession } from "@/lib/auth/session";
import { AppShell } from "@/components/AppShell";
import { SupabaseNotConfigured } from "@/components/SupabaseNotConfigured";
import { BusinessSettingsForm } from "@/components/settings/BusinessSettingsForm";
import { DeleteBusinessSection } from "@/components/settings/DeleteBusinessSection";

export default async function SettingsPage() {
  const session = await requireBusinessSession();
  if (!session.configured) {
    return <SupabaseNotConfigured />;
  }

  return (
    <AppShell
      businessName={session.business.name}
      isDemo={session.business.is_demo}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
              Settings
            </h1>
            <p className="text-sm text-[#4A5968] mt-0.5">
              Manage your business profile, reply tone, and brand guardrails.
            </p>
          </div>
          <Link
            href="/privacy"
            className="text-xs font-medium text-[#287A62] hover:underline"
          >
            Privacy &amp; Legal Review
          </Link>
        </div>
        <BusinessSettingsForm business={session.business} />
        <DeleteBusinessSection businessName={session.business.name} />
      </div>
    </AppShell>
  );
}
