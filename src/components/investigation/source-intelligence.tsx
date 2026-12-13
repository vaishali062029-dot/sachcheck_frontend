import type { Claim, Stance } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { categoryLabel, kindStyle, STANCE_STYLES } from "@/lib/verdict";
import { SafeLink } from "@/components/common/safe-link";
import { cn } from "@/lib/utils";

interface SourceRow {
  domain: string;
  publishers: Set<string>;
  categories: Set<string>;
  kinds: Set<string>;
  primary: boolean;
  secondary: boolean;
  claims: Set<number>;
  stances: Record<Stance, number>;
  items: number;
  sampleUrl: string;
}

export function aggregateSources(claims: Claim[]): SourceRow[] {
  const map = new Map<string, SourceRow>();
  for (const c of claims) {
    for (const e of c.evidence) {
      const key = (e.domain || "unknown").toLowerCase();
      let r = map.get(key);
      if (!r) {
        r = {
          domain: e.domain || "unknown",
          publishers: new Set(),
          categories: new Set(),
          kinds: new Set(),
          primary: false,
          secondary: false,
          claims: new Set(),
          stances: { supports: 0, contradicts: 0, context: 0, unrelated: 0 },
          items: 0,
          sampleUrl: e.url,
        };
        map.set(key, r);
      }
      if (e.publisher) r.publishers.add(e.publisher);
      r.categories.add(e.source_category);
      r.kinds.add(e.kind);
      if (e.is_primary) r.primary = true;
      else r.secondary = true;
      r.claims.add(c.index);
      if (e.stance in r.stances) r.stances[e.stance] += 1;
      r.items += 1;
    }
  }
  return [...map.values()].sort((a, b) => b.claims.size - a.claims.size || b.items - a.items);
}

export function SourceIntelligence({ claims }: { claims: Claim[] }) {
  const rows = aggregateSources(claims);
  if (rows.length === 0)
    return (
      <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No sources were retrieved for this investigation.
      </p>
    );
  const categories = new Map<string, number>();
  rows.forEach((r) => r.categories.forEach((c) => categories.set(c, (categories.get(c) ?? 0) + 1)));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <span className="rounded-md border border-border bg-card px-3 py-1.5 text-xs">
          <span className="font-mono text-cyan-300">{rows.length}</span> unique domains
        </span>
        <span className="rounded-md border border-border bg-card px-3 py-1.5 text-xs">
          <span className="font-mono text-cyan-300">{rows.filter((r) => r.primary).length}</span> with primary sources
        </span>
        {[...categories.entries()].map(([c, n]) => (
          <span key={c} className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            {categoryLabel(c)} <span className="font-mono text-foreground">{n}</span>
          </span>
        ))}
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-4">Domain</TableHead>
              <TableHead>Publisher</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Origin</TableHead>
              <TableHead className="text-right">Claims</TableHead>
              <TableHead className="pr-4">Stances</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.domain}>
                <TableCell className="pl-4 font-mono text-xs text-cyan-200">
                  <SafeLink href={r.sampleUrl}>{r.domain}</SafeLink>
                </TableCell>
                <TableCell className="max-w-48 truncate text-xs">{[...r.publishers].join(", ") || "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {[...r.categories].map(categoryLabel).join(", ")}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {[...r.kinds].map((k) => (
                      <span
                        key={k}
                        className={cn("rounded border px-1 py-0.5 font-mono text-[0.58rem] uppercase", kindStyle(k).cls)}
                      >
                        {kindStyle(k).label}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-[0.68rem] uppercase text-muted-foreground">
                  {r.primary && r.secondary ? "Mixed" : r.primary ? "Primary" : "Secondary"}
                </TableCell>
                <TableCell className="text-right font-mono text-xs">{r.claims.size}</TableCell>
                <TableCell className="pr-4">
                  <div className="flex gap-2 font-mono text-[0.68rem]">
                    {(Object.keys(r.stances) as Stance[])
                      .filter((s) => r.stances[s] > 0)
                      .map((s) => (
                        <span key={s} style={{ color: STANCE_STYLES[s].hex }} title={STANCE_STYLES[s].label}>
                          {STANCE_STYLES[s].label.toLowerCase()} {r.stances[s]}
                        </span>
                      ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
