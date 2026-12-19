"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function AdminAnalyticsChart({ data }: { data: Array<{ day: string; views: number; uniques: number }> }) {
  if (!data.length) return <div className="admin-chart-empty"><strong>No view data for this period</strong><span>Views are recorded after a published article is opened.</span></div>;
  return (
    <div className="admin-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
          <defs><linearGradient id="views-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#818cf8" stopOpacity={0.28} /><stop offset="95%" stopColor="#818cf8" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--subtle)", fontSize: 10 }} minTickGap={24} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--subtle)", fontSize: 10 }} />
          <Tooltip contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: 9, color: "var(--text)" }} />
          <Area type="monotone" dataKey="views" name="Views" stroke="#818cf8" strokeWidth={2} fill="url(#views-fill)" />
          <Area type="monotone" dataKey="uniques" name="Estimated unique readers" stroke="#22d3ee" strokeWidth={1.6} fill="transparent" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
