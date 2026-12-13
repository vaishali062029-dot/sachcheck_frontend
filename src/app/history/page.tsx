import type { Metadata } from "next";
import Link from "next/link";
import { HistoryList } from "@/components/history/history-list";
import { PageHeader } from "@/components/common/state-panels";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Case files"
        title="Investigation history"
        description="Every investigation, with its verdicts and full evidence trail. Search by text or filter by overall verdict."
        actions={
          <Link
            href="/investigate"
            className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-cyan-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:h-9"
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
