"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { getHealth, API_BASE, ApiError } from "@/lib/api";
import type { HealthResponse } from "@/lib/types";
import { IntegrationList, IntegrationRow } from "@/components/common/integration-list";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type State =
  | { kind: "loading" }
  | { kind: "ok"; data: HealthResponse; at: Date }
  | { kind: "error"; error: unknown };

export function SystemStatus() {
  const [state, setState] = useState<State>({ kind: "loading" });

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const data = await getHealth();
      setState({ kind: "ok", data, at: new Date() });
    } catch (error) {
      setState({ kind: "error", error });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch on mount
    void load();
  }, [load]);

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className={
              state.kind === "ok"
                ? "size-2 rounded-full bg-emerald-400 shadow-[0_0_10px] shadow-emerald-400/60"
                : state.kind === "error"
                  ? "size-2 rounded-full bg-rose-400"
                  : "size-2 animate-pulse rounded-full bg-slate-500"
            }
          />
          <span className="text-sm font-medium">
            {state.kind === "ok" ? "API online" : state.kind === "error" ? "API offline" : "Checking API…"}
          </span>
          {state.kind === "ok" && (
            <span className="font-mono text-[0.68rem] text-muted-foreground">v{state.data.version}</span>
          )}
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => void load()} aria-label="Refresh system status">
          <RefreshCw className={state.kind === "loading" ? "animate-spin" : ""} />
        </Button>
      </div>
      <div className="px-5 py-2">
        {state.kind === "loading" && (
          <div className="space-y-3 py-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        )}
        {state.kind === "error" && (
          <div className="py-4 text-sm text-muted-foreground">
            <p>
              {state.error instanceof ApiError && state.error.unreachable
                ? "The SachCheck API is not reachable right now, so integration status cannot be shown."
                : state.error instanceof Error
                  ? state.error.message
                  : "Health check failed."}
            </p>
            <p className="mt-2 font-mono text-xs text-muted-foreground/80">GET {API_BASE}/api/health</p>
          </div>
        )}
        {state.kind === "ok" && (
          <>
            <p className="eyebrow pt-3">AI engine</p>
            <ul>
              <IntegrationRow integration={state.data.ai_engine} />
            </ul>
            <p className="eyebrow border-t border-border pt-3">Evidence integrations</p>
            <IntegrationList integrations={state.data.integrations} />
          </>
        )}
      </div>
      {state.kind === "ok" && (
        <p className="border-t border-border px-5 py-2.5 font-mono text-[0.68rem] text-muted-foreground">
          Checked {state.at.toLocaleTimeString()} · live from /api/health
        </p>
      )}
    </div>
  );
}
