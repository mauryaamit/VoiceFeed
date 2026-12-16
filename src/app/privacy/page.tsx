import Link from "next/link";
import Image from "next/image";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#172331] flex flex-col">
      <header className="bg-white border-b border-[#E7ECE9]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <Image src="/logo.svg" alt="VoiceFeed" width={136} height={28} />
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-[#287A62] hover:underline"
          >
            Back to home
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="bg-white border border-[#E7ECE9] rounded-lg p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
              Privacy Notice &amp; Legal Review Points
            </h1>
            <p className="text-sm text-[#4A5968] mt-1">
              How VoiceFeed handles customer review data and what requires
              human legal review before commercial launch in India.
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-[#142235]">
              1. Data handling &amp; AI safeguards
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4A5968]">
              <li>
                <strong className="text-[#172331]">Data stored:</strong>{" "}
                Business profile details, imported/pasted review text, ratings,
                dates, reply drafts, approval history, and token usage logs.
              </li>
              <li>
                <strong className="text-[#172331]">
                  PII stripping before AI calls:
                </strong>{" "}
                Optional reviewer names, email addresses, phone numbers, and
                social handles are stripped on the server before sending review
                text to the Gemini API.
              </li>
              <li>
                <strong className="text-[#172331]">
                  Human approval required:
                </strong>{" "}
                Every reply is labelled <em>&ldquo;AI-assisted draft&rdquo;</em>{" "}
                and must be reviewed, approved, and copied manually by the
                business owner. VoiceFeed never auto-posts replies.
              </li>
              <li>
                <strong className="text-[#172331]">Tenant isolation:</strong>{" "}
                Database Row-Level Security (RLS) isolates each business
                workspace to its authenticated owner.
              </li>
              <li>
                <strong className="text-[#172331]">Data deletion:</strong>{" "}
                Business owners can delete all business data at any time from{" "}
                <Link href="/settings" className="text-[#287A62] underline">
                  Settings
                </Link>
                .
              </li>
            </ul>
          </section>

          <section className="p-4 rounded-md bg-amber-50 border border-amber-200 space-y-2">
            <h2 className="text-sm font-semibold text-[#92400E]">
              2. Legal compliance disclaimer (Human legal review required)
            </h2>
            <p className="text-xs text-[#92400E] leading-relaxed">
              VoiceFeed is an MVP. We <strong>do not claim compliance</strong>{" "}
              with Indian statutory frameworks. The following DPDP Act, IT
              Rules, and ASCI points must be reviewed by qualified legal counsel
              before commercial rollout:
            </p>
          </section>

          <section className="space-y-4 text-sm">
            <div className="p-4 rounded-md border border-[#E7ECE9] bg-[#F7F9F8] space-y-1.5">
              <h3 className="text-sm font-semibold text-[#142235]">
                Digital Personal Data Protection (DPDP) Act, 2023
              </h3>
              <ul className="list-disc pl-5 text-xs text-[#4A5968] space-y-1">
                <li>
                  Verify Data Fiduciary vs. Data Processor obligations when
                  businesses upload third-party reviewer names or public Google
                  review text.
                </li>
                <li>
                  Confirm notice, consent language, retention limits, and
                  grievance redressal officer contact details.
                </li>
                <li>
                  Review cross-border data transfer rules for third-party LLM
                  API calls (Gemini API) and cloud hosting (Supabase / Vercel).
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-md border border-[#E7ECE9] bg-[#F7F9F8] space-y-1.5">
              <h3 className="text-sm font-semibold text-[#142235]">
                Information Technology (Intermediary Guidelines &amp; Digital
                Media Ethics Code) Rules
              </h3>
              <ul className="list-disc pl-5 text-xs text-[#4A5968] space-y-1">
                <li>
                  Verify user terms prohibiting unlawful, defamatory, or
                  deceptive review replies generated or edited on the platform.
                </li>
                <li>
                  Confirm audit log retention requirements for account activity
                  and approval history.
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-md border border-[#E7ECE9] bg-[#F7F9F8] space-y-1.5">
              <h3 className="text-sm font-semibold text-[#142235]">
                ASCI Guidelines (Advertising Standards Council of India)
              </h3>
              <ul className="list-disc pl-5 text-xs text-[#4A5968] space-y-1">
                <li>
                  Ensure businesses do not use AI-assisted replies to make
                  unsubstantiated performance, medical, or guarantee claims
                  (especially for clinics and food businesses).
                </li>
                <li>
                  Verify any future testimonial or marketing claims on the
                  landing page against ASCI influencer/endorsement rules.
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
