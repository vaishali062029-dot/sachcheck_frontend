import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PageHeader } from "@/components/common/state-panels";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Intelligence overview"
        title="Dashboard"
        description="What SachCheck has investigated so far — verdict mix, evidence sources and activity. Every number comes from GET /api/stats."
      />
      <div className="mt-8">
        <DashboardView />
      </div>
    </div>
  );
}
