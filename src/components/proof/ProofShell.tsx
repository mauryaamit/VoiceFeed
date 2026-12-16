"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const PROOF_TABS = [
  { href: "/proof/evaluation", label: "Evaluation (25)" },
  { href: "/proof/break-test", label: "Break-Tests (10)" },
  { href: "/proof/time-trial", label: "Time Trial Log" },
  { href: "/proof/cost", label: "Cost Log" },
];

export function ProofShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#172331] flex flex-col">
      <header className="bg-white border-b border-[#E7ECE9]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Image src="/logo.svg" alt="VoiceFeed" width={132} height={26} />
            </Link>
            <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#EEF3F0] text-[#287A62] border border-[#82CDB5]">
              Stage 3 · Proof
            </span>
          </div>

          <nav aria-label="Proof sections" className="flex flex-wrap gap-1.5">
            {PROOF_TABS.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                    active
                      ? "bg-[#142235] text-white"
                      : "text-[#4A5968] hover:bg-[#EEF3F0] hover:text-[#172331]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
            <Link
              href="/overview"
              className="px-3 py-1.5 rounded-md text-xs font-medium border border-[#E7ECE9] text-[#142235] hover:bg-[#EEF3F0]"
            >
              App
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
