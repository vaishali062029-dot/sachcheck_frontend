import type { Metadata } from "next";
import Link from "next/link";
import { HistoryList } from "@/components/history/history-list";
import { PageHeader } from "@/components/common/state-panels";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Case files"
        title="Investigation history"
        description="Every investigation, with its verdicts and full evidence trail. Search by text or filter by overall verdict."
        actions={
          <Link
            href="/investigate"
            className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-cyan-300"
          >
            New investigation
          </Link>
        }
      />
      <div className="mt-8">
        <HistoryList />
      </div>
    </div>
  );
}
