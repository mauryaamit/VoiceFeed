"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ReplyLanguage } from "@/types/database";

const CATEGORIES = [
  "Café / Restaurant",
  "Salon / Spa",
  "Clinic / Healthcare",
  "Retail / Store",
  "Other",
];

const TONES = [
  "Warm & welcoming",
  "Calm & professional",
  "Concise & polite",
  "Friendly & neighbourhood",
];

const LANGUAGES: ReplyLanguage[] = ["English", "Hindi", "Hinglish"];

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [tone, setTone] = useState(TONES[0]);
  const [replyLanguage, setReplyLanguage] = useState<ReplyLanguage>("English");
  const [phrasesToUse, setPhrasesToUse] = useState("");
  const [claimsToAvoid, setClaimsToAvoid] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { error: insertError } = await supabase.from("businesses").insert({
        owner_id: user.id,
        name: name.trim(),
        category,
        description: description.trim(),
        tone,
        reply_language: replyLanguage,
        phrases_to_use: phrasesToUse.trim(),
        claims_to_avoid: claimsToAvoid.trim(),
      });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      router.push("/reviews");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save business profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] py-8 px-4">
      <div className="mx-auto max-w-xl bg-white border border-[#E7ECE9] rounded-lg p-6 sm:p-8">
        <Image
          src="/logo.svg"
          alt="VoiceFeed"
          width={136}
          height={28}
          className="mb-6"
        />
        <h1 className="text-xl font-semibold text-[#142235] tracking-tight">
          Tell VoiceFeed about your business
        </h1>
        <p className="text-sm text-[#4A5968] mt-1 mb-6">
          This shapes every AI-assisted reply draft so it sounds like you and
          respects your boundaries.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-md border border-[#B91C1C]/30 bg-red-50 text-xs text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-medium text-[#172331] mb-1.5"
            >
              Business name *
            </label>
            <input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Filter & Roast Café, Indiranagar"
              className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="category"
                className="block text-xs font-medium text-[#172331] mb-1.5"
              >
                Category *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="replyLanguage"
                className="block text-xs font-medium text-[#172331] mb-1.5"
              >
                Reply language *
              </label>
              <select
                id="replyLanguage"
                value={replyLanguage}
                onChange={(e) =>
                  setReplyLanguage(e.target.value as ReplyLanguage)
                }
                className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="tone"
              className="block text-xs font-medium text-[#172331] mb-1.5"
            >
              Reply tone
            </label>
            <select
              id="tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-xs font-medium text-[#172331] mb-1.5"
            >
              Short description
            </label>
            <textarea
              id="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="South Indian breakfast & filter coffee spot open 7am–10pm."
              className="w-full p-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            />
          </div>

          <div>
            <label
              htmlFor="phrases"
              className="block text-xs font-medium text-[#172331] mb-1.5"
            >
              Phrases to use (optional)
            </label>
            <input
              id="phrases"
              value={phrasesToUse}
              onChange={(e) => setPhrasesToUse(e.target.value)}
              placeholder="e.g., Warm regards, Team Filter & Roast; Hope to welcome you again"
              className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            />
          </div>

          <div>
            <label
              htmlFor="avoid"
              className="block text-xs font-medium text-[#172331] mb-1.5"
            >
              Claims to avoid (optional)
            </label>
            <input
              id="avoid"
              value={claimsToAvoid}
              onChange={(e) => setClaimsToAvoid(e.target.value)}
              placeholder="e.g., Never promise free desserts, refunds, or 100% organic claims"
              className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm text-[#172331] focus:outline-none focus:border-[#287A62]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-10 rounded-md bg-[#287A62] text-white text-sm font-medium hover:bg-[#216652] disabled:opacity-50"
          >
            {saving ? "Saving profile..." : "Save and continue to Reviews"}
          </button>
        </form>
      </div>
    </div>
  );
}
