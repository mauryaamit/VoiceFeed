"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Business, ReplyLanguage } from "@/types/database";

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

export function BusinessSettingsForm({ business }: { business: Business }) {
  const [name, setName] = useState(business.name);
  const [category, setCategory] = useState(business.category);
  const [description, setDescription] = useState(business.description);
  const [tone, setTone] = useState(business.tone);
  const [replyLanguage, setReplyLanguage] = useState<ReplyLanguage>(
    business.reply_language
  );
  const [phrasesToUse, setPhrasesToUse] = useState(business.phrases_to_use);
  const [claimsToAvoid, setClaimsToAvoid] = useState(business.claims_to_avoid);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("businesses")
        .update({
          name: name.trim(),
          category,
          description: description.trim(),
          tone,
          reply_language: replyLanguage,
          phrases_to_use: phrasesToUse.trim(),
          claims_to_avoid: claimsToAvoid.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", business.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }
      setMessage("Business settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E7ECE9] rounded-lg p-6 space-y-4 max-w-2xl"
    >
      {error && (
        <div
          role="alert"
          className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      )}
      {message && (
        <div className="p-3 rounded-md border border-[#82CDB5] bg-[#EEF3F0] text-xs text-[#287A62]">
          {message}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-[#172331] mb-1.5">
          Business name
        </label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#172331] mb-1.5">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#172331] mb-1.5">
            Reply language
          </label>
          <select
            value={replyLanguage}
            onChange={(e) =>
              setReplyLanguage(e.target.value as ReplyLanguage)
            }
            className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#172331] mb-1.5">
          Reply tone
        </label>
        <select
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] bg-white text-sm"
        >
          {TONES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#172331] mb-1.5">
          Description
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 rounded-md border border-[#E7ECE9] text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#172331] mb-1.5">
          Phrases to use
        </label>
        <input
          value={phrasesToUse}
          onChange={(e) => setPhrasesToUse(e.target.value)}
          className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#172331] mb-1.5">
          Claims to avoid
        </label>
        <input
          value={claimsToAvoid}
          onChange={(e) => setClaimsToAvoid(e.target.value)}
          className="w-full h-10 px-3 rounded-md border border-[#E7ECE9] text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="h-9 px-4 rounded-md bg-[#142235] text-white text-xs font-medium hover:bg-[#1E324D] disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
