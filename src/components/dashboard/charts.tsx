"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { VerdictCounts } from "@/lib/types";
import { VERDICTS } from "@/lib/types";
import { verdictStyle } from "@/lib/verdict";
import { cn } from "@/lib/utils";
import { shortDay } from "@/components/history/relative-time";

const AXIS = { fill: "#6B7888", fontSize: 11 };
const TOOLTIP_STYLE = {
  contentStyle: {
    background: "#111a25",
    border: "1px solid #1C2530",
    borderRadius: 8,
    fontSize: 12,
    color: "#E6EDF3",
  },
  itemStyle: { color: "#E6EDF3" },
  labelStyle: { color: "#8B98A8", marginBottom: 4 },
  cursor: { fill: "rgba(148,163,184,0.06)" },
};

function pct(n: number, total: number) {
  return total > 0 ? Math.round((n / total) * 100) : 0;
}

/* ------------------------------------------------------- verdict donut */

export function VerdictDonut({ verdicts }: { verdicts: VerdictCounts }) {
  const data = VERDICTS.map((v) => ({ name: verdictStyle(v).label, key: v, value: verdicts[v] ?? 0 }));
  const total = data.reduce((n, d) => n + d.value, 0);
  const nonZero = data.filter((d) => d.value > 0);

  if (total === 0)
    return <p className="py-10 text-center text-sm text-muted-foreground">No claim verdicts recorded yet.</p>;

  return (
    <figure className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <figcaption className="sr-only">
        Verdict distribution across {total} claims:{" "}
        {data.map((d) => `${d.name} ${d.value} (${pct(d.value, total)}%)`).join(", ")}.
      </figcaption>
      <div className="relative size-40 shrink-0 sm:size-44" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={nonZero}
              dataKey="value"
              nameKey="name"
              innerRadius="66%"
              outerRadius="96%"
              paddingAngle={nonZero.length > 1 ? 2 : 0}
              stroke="#0F1620"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {nonZero.map((d) => (
                <Cell key={d.key} fill={verdictStyle(d.key).hex} />
              ))}
            </Pie>
            <Tooltip {...TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl tabular-nums">{total.toLocaleString()}</span>
          <span className="eyebrow">claims</span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-3" aria-hidden>
        {data.map((d) => {
          const s = verdictStyle(d.key);
          const p = pct(d.value, total);
          return (
            <li key={d.key}>
              <div className="flex items-baseline gap-3 text-sm">
                <span className={cn("size-2 shrink-0 self-center rounded-full", s.dot)} />
                <span className={cn("flex-1", d.value > 0 ? "text-foreground/90" : "text-muted-foreground")}>
                  {d.name}
                </span>
                <span className="font-mono tabular-nums">{d.value}</span>
                <span className="w-10 text-right font-mono text-xs tabular-nums text-muted-foreground">{p}%</span>
              </div>
              <div className="mt-1.5 ml-5 h-1 rounded-full bg-border/70">
                <div className="h-full rounded-full" style={{ width: `${p}%`, background: s.hex, opacity: 0.75 }} />
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

/* -------------------------------------------------------- daily activity */

export function DailyChart({ daily }: { daily: { date: string; count: number }[] }) {
  if (daily.length === 0)
    return <p className="py-10 text-center text-sm text-muted-foreground">No daily activity recorded yet.</p>;

  const total = daily.reduce((n, d) => n + d.count, 0);
  const busiest = daily.reduce((a, b) => (b.count > a.count ? b : a), daily[0]);
  const active = daily.filter((d) => d.count > 0);
  const range = `${shortDay(daily[0].date)} – ${shortDay(daily[daily.length - 1].date)}`;

  return (
    <figure>
      <figcaption className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>
          <span className="font-mono text-foreground tabular-nums">{total.toLocaleString()}</span> investigations ·{" "}
          {range}
        </span>
        {busiest.count > 0 && (
          <span>
            Busiest: <span className="text-foreground">{shortDay(busiest.date)}</span>{" "}
            <span className="font-mono tabular-nums">({busiest.count})</span>
          </span>
        )}
      </figcaption>
      <div className="h-52 [&_.recharts-cartesian-axis-tick_text]:font-mono sm:h-60" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={daily} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barCategoryGap="18%">
            <CartesianGrid stroke="#1C2530" vertical={false} />
            <XAxis
              dataKey="date"
              tick={AXIS}
              tickLine={false}
              axisLine={{ stroke: "#1C2530" }}
              tickFormatter={(v: string) => shortDay(v)}
              interval="preserveStartEnd"
              minTickGap={18}
            />
            <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} width={32} />
            <Tooltip {...TOOLTIP_STYLE} labelFormatter={(l) => shortDay(String(l))} />
            <Bar
              dataKey="count"
              name="Investigations"
              fill="#22D3EE"
              radius={[3, 3, 0, 0]}
              maxBarSize={32}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {active.length === 0 ? (
          <li>No investigations in this period.</li>
        ) : (
          active.map((d) => (
            <li key={d.date}>
              {shortDay(d.date)}: {d.count} investigation{d.count === 1 ? "" : "s"}
            </li>
          ))
        )}
      </ul>
    </figure>
  );
}

/* ------------------------------------------------------------ bar list */

export interface BarListRow {
  key: string;
  label: string;
  value: number;
}

/**
 * Text-first horizontal bar list: every value is printed, bars are decorative.
 * Reads well at 320px and needs no separate text alternative.
 */
export function BarList({
  rows,
  barClassName = "bg-cyan-300/70",
  ranked = false,
  monoLabels = false,
  showShare = true,
  emptyText = "No data yet.",
  label,
}: {
  rows: BarListRow[];
  barClassName?: string;
  ranked?: boolean;
  monoLabels?: boolean;
  showShare?: boolean;
  emptyText?: string;
  label: string;
}) {
  if (rows.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">{emptyText}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const total = rows.reduce((n, r) => n + r.value, 0);
  return (
    <ol className="space-y-3" aria-label={label}>
      {rows.map((r, i) => (
        <li key={r.key}>
          <div className="flex items-baseline gap-3 text-sm">
            {ranked && (
              <span className="w-5 shrink-0 font-mono text-[0.68rem] tabular-nums text-muted-foreground" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
            )}
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                monoLabels ? "font-mono text-xs text-cyan-100/90" : "text-foreground/90",
              )}
              title={r.label}
            >
              {r.label}
            </span>
            <span className="font-mono text-sm tabular-nums">{r.value.toLocaleString()}</span>
            {showShare && (
              <span className="w-10 text-right font-mono text-xs tabular-nums text-muted-foreground">
                {pct(r.value, total)}%
              </span>
            )}
          </div>
          <div className={cn("mt-1.5 h-1 rounded-full bg-border/70", ranked && "ml-8")} aria-hidden>
            <div className={cn("h-full rounded-full", barClassName)} style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function toRows(data: Record<string, number>, labelFor: (k: string) => string = (k) => k): BarListRow[] {
  return Object.entries(data)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ key: k, label: labelFor(k), value: v }))
    .sort((a, b) => b.value - a.value);
}
