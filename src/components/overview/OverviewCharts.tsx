"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  SentimentSlice,
  ThemeStat,
  VolumePoint,
} from "@/lib/analytics/metrics";

export function OverviewCharts({
  sentimentSplit,
  volumeOverTime,
  themeStats,
}: {
  sentimentSplit: SentimentSlice[];
  volumeOverTime: VolumePoint[];
  themeStats: ThemeStat[];
}) {
  const hasSentiment = sentimentSplit.some((s) => s.count > 0);
  const topThemes = themeStats.slice(0, 6);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Sentiment Split */}
      <section className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-[#142235] mb-1">
          Sentiment breakdown
        </h2>
        <p className="text-xs text-[#4A5968] mb-4">
          Computed from analysed reviews
        </p>

        {!hasSentiment ? (
          <div className="h-52 flex items-center justify-center text-xs text-[#4A5968] bg-[#F7F9F8] rounded-md border border-[#E7ECE9]">
            No analysed reviews yet.
          </div>
        ) : (
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sentimentSplit}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE9" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#4A5968" }}
                  axisLine={{ stroke: "#E7ECE9" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#4A5968" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    borderColor: "#E7ECE9",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {sentimentSplit.map((entry) => (
                    <Cell key={entry.sentiment} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Volume Over Time */}
      <section className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-[#142235] mb-1">
          Volume over time
        </h2>
        <p className="text-xs text-[#4A5968] mb-4">
          Reviews grouped by review date
        </p>

        {volumeOverTime.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-xs text-[#4A5968] bg-[#F7F9F8] rounded-md border border-[#E7ECE9]">
            No review dates recorded yet.
          </div>
        ) : (
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={volumeOverTime}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE9" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#4A5968" }}
                  axisLine={{ stroke: "#E7ECE9" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#4A5968" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    borderColor: "#E7ECE9",
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#142235"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#287A62" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Top Complaint & Praise Themes */}
      <section className="bg-white border border-[#E7ECE9] rounded-lg p-4 sm:p-5 lg:col-span-2">
        <h2 className="text-sm font-semibold text-[#142235] mb-1">
          Top praise and complaint themes
        </h2>
        <p className="text-xs text-[#4A5968] mb-4">
          Count of positive vs negative/mixed mentions per aspect
        </p>

        {topThemes.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-xs text-[#4A5968] bg-[#F7F9F8] rounded-md border border-[#E7ECE9]">
            Analyse reviews to see praise and complaint themes.
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topThemes}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE9" />
                <XAxis
                  dataKey="aspect"
                  tick={{ fontSize: 12, fill: "#4A5968" }}
                  axisLine={{ stroke: "#E7ECE9" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#4A5968" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    borderColor: "#E7ECE9",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="praiseCount"
                  name="Praise"
                  fill="#287A62"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="complaintCount"
                  name="Complaints"
                  fill="#B91C1C"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
