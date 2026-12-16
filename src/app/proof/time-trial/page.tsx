"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { ProofShell } from "@/components/proof/ProofShell";
import {
  computeTimeTrialStats,
  type TimeTrialEntry,
} from "@/lib/proof/stats";

export default function TimeTrialPage() {
  const [entries, setEntries] = useState<TimeTrialEntry[]>([]);
  const [business, setBusiness] = useState("");
  const [taskNumber, setTaskNumber] = useState("1");
  const [method, setMethod] = useState<"usual" | "VoiceFeed">("VoiceFeed");
  const [minutes, setMinutes] = useState("");
  const [ownerRating, setOwnerRating] = useState("5");

  const stats = useMemo(() => computeTimeTrialStats(entries), [entries]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const mins = Number(minutes);
    const task = Number(taskNumber);
    const rating = Number(ownerRating);
    if (!business.trim() || Number.isNaN(mins) || mins < 0) return;

    const entry: TimeTrialEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      business: business.trim(),
      taskNumber: task,
      method,
      minutes: mins,
      ownerRating: rating,
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => [entry, ...prev]);
    setMinutes("");
  }

  function exportCsv() {
    const header = [
      "business",
      "task_number",
      "method",
      "minutes",
      "owner_rating",
      "created_at",
    ].join(",");
    const rows = entries.map((e) => {
      const esc = (v: unknown) =>
        `"${String(v ?? "").replaceAll('"', '""')}"`;
      return [
        esc(e.business),
        esc(e.taskNumber),
        esc(e.method),
        esc(e.minutes),
        esc(e.ownerRating),
        esc(e.createdAt),
      ].join(",");
    });
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "voicefeed-time-trials.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ProofShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#142235] tracking-tight">
              Time Trial Log
            </h1>
            <p className="text-sm text-[#4A5968] mt-0.5">
              Record real owner timing comparing usual workflow vs VoiceFeed.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[#E7ECE9] bg-white text-xs font-medium text-[#142235] hover:bg-[#EEF3F0] disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">Usual avg time</p>
            <p className="text-xl font-semibold text-[#142235] tabular-nums mt-1">
              {stats.usualAvgMinutes !== null
                ? `${stats.usualAvgMinutes} min`
                : "—"}
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">VoiceFeed avg time</p>
            <p className="text-xl font-semibold text-[#287A62] tabular-nums mt-1">
              {stats.voicefeedAvgMinutes !== null
                ? `${stats.voicefeedAvgMinutes} min`
                : "—"}
            </p>
          </div>
          <div className="bg-white border border-[#E7ECE9] rounded-lg p-4">
            <p className="text-xs text-[#4A5968]">VoiceFeed avg rating</p>
            <p className="text-xl font-semibold text-[#142235] tabular-nums mt-1">
              {stats.voicefeedAvgRating !== null
                ? `${stats.voicefeedAvgRating} / 5`
                : "—"}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAdd}
          className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-[#172331] mb-1">
              Business
            </label>
            <input
              required
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder="e.g., Filter & Roast Café"
              className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172331] mb-1">
              Task #
            </label>
            <input
              type="number"
              min={1}
              required
              value={taskNumber}
              onChange={(e) => setTaskNumber(e.target.value)}
              className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172331] mb-1">
              Method
            </label>
            <select
              value={method}
              onChange={(e) =>
                setMethod(e.target.value as "usual" | "VoiceFeed")
              }
              className="w-full h-9 px-2 rounded-md border border-[#E7ECE9] bg-white text-xs"
            >
              <option value="usual">Usual</option>
              <option value="VoiceFeed">VoiceFeed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172331] mb-1">
              Minutes
            </label>
            <input
              type="number"
              step="0.1"
              min={0}
              required
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              placeholder="4.5"
              className="w-full h-9 px-2.5 rounded-md border border-[#E7ECE9] text-xs tabular-nums"
            />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-[#172331] mb-1">
                Rating (1–5)
              </label>
              <select
                value={ownerRating}
                onChange={(e) => setOwnerRating(e.target.value)}
                className="w-full h-9 px-2 rounded-md border border-[#E7ECE9] bg-white text-xs"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="h-9 px-3 rounded-md bg-[#287A62] text-white text-xs font-medium hover:bg-[#216652] inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </form>

        <div className="bg-white border border-[#E7ECE9] rounded-lg overflow-hidden">
          {entries.length === 0 ? (
            <p className="p-5 text-xs text-[#4A5968]">
              No time trials logged yet. Add your first observation above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F9F8] border-b border-[#E7ECE9] text-[#4A5968]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Business</th>
                    <th className="px-4 py-2.5 font-medium">Task</th>
                    <th className="px-4 py-2.5 font-medium">Method</th>
                    <th className="px-4 py-2.5 font-medium">Minutes</th>
                    <th className="px-4 py-2.5 font-medium">Owner rating</th>
                    <th className="px-4 py-2.5 font-medium text-right">
                      Remove
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7ECE9]">
                  {entries.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-2.5 font-medium text-[#172331]">
                        {e.business}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums">
                        #{e.taskNumber}
                      </td>
                      <td className="px-4 py-2.5">{e.method}</td>
                      <td className="px-4 py-2.5 tabular-nums">{e.minutes}</td>
                      <td className="px-4 py-2.5 tabular-nums">
                        {e.ownerRating}/5
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setEntries((prev) =>
                              prev.filter((item) => item.id !== e.id)
                            )
                          }
                          aria-label="Delete entry"
                          className="p-1 text-[#4A5968] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ProofShell>
  );
}
