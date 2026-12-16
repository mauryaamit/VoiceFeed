"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function DeleteBusinessSection({
  businessName,
}: {
  businessName: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      const res = await fetch("/api/business/delete", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not delete business data.");
        return;
      }
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete business data."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="bg-white border border-red-200 rounded-lg p-6 max-w-2xl space-y-3">
      <h2 className="text-base font-semibold text-[#B91C1C]">
        Delete my business data
      </h2>
      <p className="text-xs text-[#4A5968] leading-relaxed">
        Permanently removes your business profile, imported reviews, AI analyses,
        reply drafts, approval history, and token usage logs. This cannot be
        undone.
      </p>

      {error && (
        <div
          role="alert"
          className="p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-red-200 bg-red-50 text-xs font-medium text-[#B91C1C] hover:bg-red-100"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete my business data
        </button>
      ) : (
        <div className="space-y-3 pt-2 border-t border-[#E7ECE9]">
          <label className="block text-xs text-[#172331]">
            Type <strong>{businessName}</strong> to confirm deletion:
          </label>
          <input
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            placeholder={businessName}
            className="w-full h-9 px-3 rounded-md border border-[#E7ECE9] text-xs"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setTypedName("");
              }}
              className="h-9 px-3 rounded-md border border-[#E7ECE9] text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting || typedName.trim() !== businessName.trim()}
              onClick={handleDelete}
              className="h-9 px-4 rounded-md bg-[#B91C1C] text-white text-xs font-medium hover:bg-red-800 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Confirm permanent deletion"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
