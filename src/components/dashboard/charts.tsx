"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { VerdictCounts } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { verdictStyle } from "@/lib/verdict";

const AXIS = { fill: "#6B7888", fontSize: 11 };
const TOOLTIP_STYLE = {
  contentStyle: {
    background: "#111a25",
    border: "1px solid #1C2530",
    borderRadius: 6,
    fontSize: 12,
    color: "#E6EDF3",
  },
  itemStyle: { color: "#E6EDF3" },
  labelStyle: { color: "#8B98A8", marginBottom: 4 },
  cursor: { fill: "rgba(148,163,184,0.06)" },
};

export function VerdictDonut({ verdicts }: { verdicts: VerdictCounts }) {
  const data = VERDICTS.map((v) => ({ name: verdictStyle(v).label, key: v, value: verdicts[v] ?? 0 }));
  const total = data.reduce((n, d) => n + d.value, 0);
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[180px_1fr]">
      <div className="relative h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.filter((d) => d.value > 0)}
              dataKey="value"
              nameKey="name"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={data.filter((d) => d.value > 0).length > 1 ? 2 : 0}
              stroke="#0F1620"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data
                .filter((d) => d.value > 0)
                .map((d) => (
                  <Cell key={d.key} fill={verdictStyle(d.key).hex} />
                ))}
            </Pie>
            <Tooltip {...TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl">{total}</span>
          <span className="eyebrow">claims</span>
        </div>
      </div>
      <ul className="space-y-2.5">
        {data.map((d) => (
          <li key={d.key} className="flex items-center gap-3 text-sm">
            <span className="size-2 rounded-full" style={{ background: verdictStyle(d.key).hex }} />
            <span className="flex-1 text-muted-foreground">{d.name}</span>
            <span className="font-mono">{d.value}</span>
            <span className="w-12 text-right font-mono text-xs text-muted-foreground">
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DailyChart({ daily }: { daily: { date: string; count: number }[] }) {
  if (daily.length === 0)
    return <p className="py-10 text-center text-sm text-muted-foreground">No daily activity recorded yet.</p>;
  return (
    <div className="h-56 [&_.recharts-cartesian-axis-tick_text]:font-mono">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={daily} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="dailyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1C2530" vertical={false} />
          <XAxis dataKey="date" tick={AXIS} tickLine={false} axisLine={{ stroke: "#1C2530" }} minTickGap={24} />
          <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
          <Tooltip {...TOOLTIP_STYLE} />
          <Area
            type="linear"
            dataKey="count"
            name="Investigations"
            stroke="#22D3EE"
            strokeWidth={1.75}
            fill="url(#dailyFill)"
            isAnimationActive={false}
            dot={daily.length < 12 ? { r: 2.5, fill: "#22D3EE", strokeWidth: 0 } : false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HBarChart({
  data,
  color = "#2DD4BF",
  labelFor = (k: string) => k,
}: {
  data: Record<string, number>;
  color?: string;
  labelFor?: (k: string) => string;
}) {
  const rows = Object.entries(data)
    .map(([k, v]) => ({ name: labelFor(k), value: v }))
    .sort((a, b) => b.value - a.value);
  if (rows.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">No data yet.</p>;
  return (
    <div className="[&_.recharts-cartesian-axis-tick_text]:font-mono" style={{ height: Math.max(120, rows.length * 34 + 16) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }} barCategoryGap={8}>
          <CartesianGrid stroke="#1C2530" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={{ ...AXIS, fill: "#8B98A8" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip {...TOOLTIP_STYLE} />
          <Bar dataKey="value" name="Count" fill={color} radius={[0, 3, 3, 0]} isAnimationActive={false} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
