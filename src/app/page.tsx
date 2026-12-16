import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Upload, MessageSquareCheck } from "lucide-react";
import { LeadSignupForm } from "@/components/landing/LeadSignupForm";

const PRICING_TIERS = [
  {
    name: "Starter",
    price: "₹499",
    period: "/month",
    note: "Pricing hypothesis",
    description: "For single-location cafés, salons, or clinics.",
    points: [
      "Up to 150 reviews/month",
      "English, Hindi & Hinglish replies",
      "Human-approved copy & post",
    ],
  },
  {
    name: "Growth",
    price: "₹999",
    period: "/month",
    note: "Pricing hypothesis",
    description: "For busy neighbourhood businesses with steady volume.",
    points: [
      "Up to 600 reviews/month",
      "Pattern insights & complaint alerts",
      "Full approval history log",
    ],
  },
  {
    name: "Multi-Outlet",
    price: "₹1,999",
    period: "/month",
    note: "Pricing hypothesis",
    description: "For growing brands across 2–5 locations.",
    points: [
      "Up to 2,000 reviews/month",
      "Location-level filtering",
      "Priority onboarding support",
    ],
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#172331] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#E7ECE9] bg-white sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Image
            src="/logo.svg"
            alt="VoiceFeed"
            width={140}
            height={28}
            priority
          />
          <div className="flex items-center gap-2">
            <Link
              href="/demo"
              className="hidden sm:inline-flex h-9 px-3 items-center rounded-md text-xs font-medium text-[#287A62] hover:bg-[#EEF3F0]"
            >
              Try Demo
            </Link>
            <Link
              href="/login"
              className="h-9 px-3.5 inline-flex items-center rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#172331] hover:bg-[#EEF3F0]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="h-9 px-3.5 inline-flex items-center rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652]"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#287A62]">
              Listen. Understand. Improve.
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#142235] leading-tight">
              Turn Google reviews into clear actions and human-approved replies.
            </h1>
            <p className="text-base text-[#4A5968] leading-relaxed">
              Built for Indian cafés, salons, and clinics that have customer
              reviews piling up and no time to read or answer them.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="h-10 px-5 inline-flex items-center rounded-md bg-[#142235] text-white text-sm font-medium hover:bg-[#1E324D]"
              >
                Create free account
              </Link>
              <Link
                href="/demo"
                className="h-10 px-5 inline-flex items-center rounded-md border border-[#E7ECE9] bg-white text-sm font-medium text-[#172331] hover:bg-[#EEF3F0]"
              >
                Explore Demo Dosa Café
              </Link>
            </div>
          </div>

          {/* Illustrative Product Preview */}
          <div className="lg:col-span-6 bg-white border border-[#E7ECE9] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <span className="text-xs font-semibold text-[#142235]">
                Demo Dosa Café · Review Queue
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F7F9F8] border border-[#E7ECE9] text-[#4A5968]">
                Illustrative product preview
              </span>
            </div>
            <div className="p-3.5 rounded-md bg-[#F7F9F8] border border-[#E7ECE9] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#142235] tabular-nums">
                  4/5 · Google
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-50 text-[#B45309] border border-amber-200 font-medium">
                  Mixed
                </span>
              </div>
              <p className="text-xs text-[#172331]">
                &ldquo;Sunday morning wait was 25 minutes, though the ghee roast
                made up for it.&rdquo;
              </p>
              <p className="text-[11px] text-[#4A5968]">
                Aspects: <strong className="text-[#142235]">waiting time</strong>,{" "}
                <strong className="text-[#142235]">food</strong>
              </p>
            </div>
            <div className="p-3.5 rounded-md border border-[#82CDB5] bg-[#EEF3F0]/50 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#142235]">
                  AI-assisted draft
                </span>
                <span className="text-[#287A62] font-medium">
                  Awaiting owner approval
                </span>
              </div>
              <p className="text-xs text-[#172331]">
                Thank you for your patience on Sunday morning! We are glad you
                enjoyed the ghee roast and are working on smoother weekend
                seating.
              </p>
              <div className="flex gap-2 pt-1">
                <span className="px-2.5 py-1 rounded bg-[#287A62] text-white text-[11px] font-medium">
                  Approve
                </span>
                <span className="px-2.5 py-1 rounded bg-[#142235] text-white text-[11px] font-medium">
                  Copy &amp; post manually
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-t border-[#E7ECE9] bg-white py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-[#142235]">
                How human-approved replies work
              </h2>
              <p className="text-sm text-[#4A5968] mt-1">
                VoiceFeed never publishes a reply on its own. You stay in
                control of every word.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-lg border border-[#E7ECE9] bg-[#F7F9F8] space-y-2">
                <Upload className="w-5 h-5 text-[#287A62]" />
                <h3 className="text-sm font-semibold text-[#142235]">
                  1. Import CSV or paste reviews
                </h3>
                <p className="text-xs text-[#4A5968] leading-relaxed">
                  Upload exported reviews or paste a single review. Reviewer
                  names and contact details are stripped before AI analysis.
                </p>
              </div>
              <div className="p-5 rounded-lg border border-[#E7ECE9] bg-[#F7F9F8] space-y-2">
                <ShieldCheck className="w-5 h-5 text-[#287A62]" />
                <h3 className="text-sm font-semibold text-[#142235]">
                  2. Spot patterns &amp; serious alerts
                </h3>
                <p className="text-xs text-[#4A5968] leading-relaxed">
                  See praise and complaint counts backed by exact customer
                  quotes. Food safety, injury, or legal issues are flagged for
                  human attention.
                </p>
              </div>
              <div className="p-5 rounded-lg border border-[#E7ECE9] bg-[#F7F9F8] space-y-2">
                <MessageSquareCheck className="w-5 h-5 text-[#287A62]" />
                <h3 className="text-sm font-semibold text-[#142235]">
                  3. Edit, approve &amp; copy
                </h3>
                <p className="text-xs text-[#4A5968] leading-relaxed">
                  Review the AI-assisted draft in English, Hindi, or Hinglish,
                  edit or approve it, and copy it to post manually.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Hypotheses */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-[#142235]">
              Pricing hypotheses
            </h2>
            <p className="text-sm text-[#4A5968] mt-1">
              Planned monthly tiers we are validating with early Indian SMBs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className="bg-white border border-[#E7ECE9] rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#142235]">
                      {tier.name}
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[#F7F9F8] border border-[#E7ECE9] text-[#4A5968]">
                      {tier.note}
                    </span>
                  </div>
                  <p className="text-2xl font-semibold text-[#142235] tabular-nums">
                    {tier.price}
                    <span className="text-xs font-normal text-[#4A5968]">
                      {tier.period}
                    </span>
                  </p>
                  <p className="text-xs text-[#4A5968]">{tier.description}</p>
                </div>
                <ul className="space-y-1.5 text-xs text-[#172331] pt-3 border-t border-[#E7ECE9]">
                  {tier.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#287A62] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Interest Sign-up Form */}
        <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-16 space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-[#142235]">
              Join the early access list
            </h2>
            <p className="text-sm text-[#4A5968] mt-1">
              Leave your work email and business type. Consent is recorded
              explicitly.
            </p>
          </div>
          <LeadSignupForm />
        </section>
      </main>

      <footer className="border-t border-[#E7ECE9] bg-white py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A5968]">
          <span>VoiceFeed — Listen. Understand. Improve.</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/demo" className="hover:text-[#142235]">
              Demo Dosa Café
            </Link>
            <Link href="/privacy" className="hover:text-[#142235]">
              Privacy &amp; Legal Notice
            </Link>
            <Link href="/proof/evaluation" className="hover:text-[#142235]">
              Evaluation &amp; Proof
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
