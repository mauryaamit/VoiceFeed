"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  Lightbulb,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/reviews", label: "Reviews", icon: MessageSquareText },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({
  businessName,
  isDemo,
  children,
}: {
  businessName: string;
  isDemo?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#172331] flex flex-col">
      <header className="bg-white border-b border-[#E7ECE9] sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/overview" className="shrink-0">
              <Image
                src="/logo.svg"
                alt="VoiceFeed"
                width={136}
                height={28}
                priority
              />
            </Link>

            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#142235] text-white"
                        : "text-[#4A5968] hover:text-[#172331] hover:bg-[#EEF3F0]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-[#4A5968] max-w-[200px] truncate">
              {businessName}
            </span>
            {isDemo && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#EEF3F0] text-[#287A62] border border-[#82CDB5]">
                Demo
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-[#E7ECE9] bg-white text-[#172331] hover:bg-[#EEF3F0] disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              {signingOut ? "Signing out..." : "Log out"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#E7ECE9] text-[#172331]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E7ECE9] bg-white px-4 py-3 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-[#E7ECE9]">
              <span className="text-xs font-medium text-[#4A5968] truncate">
                {businessName}
              </span>
              {isDemo && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#EEF3F0] text-[#287A62] border border-[#82CDB5]">
                  Demo
                </span>
              )}
            </div>
            <nav aria-label="Mobile Primary" className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium ${
                      active
                        ? "bg-[#142235] text-white"
                        : "text-[#4A5968] bg-[#F7F9F8] hover:text-[#172331]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md text-xs font-medium border border-[#E7ECE9] bg-white text-[#172331] hover:bg-[#EEF3F0]"
            >
              <LogOut className="w-3.5 h-3.5" />
              {signingOut ? "Signing out..." : "Log out"}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
