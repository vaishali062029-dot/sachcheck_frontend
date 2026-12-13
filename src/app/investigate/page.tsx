import type { Metadata } from "next";
import { InvestigateWorkspace } from "@/components/investigate/workspace";
import { PageHeader } from "@/components/common/state-panels";

export const metadata: Metadata = { title: "Investigate" };

export default function InvestigatePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="Investigation workspace"
        title="What would you like to verify?"
        description="Paste text, fetch an article or upload a screenshot. You can review extracted text before the investigation begins."
      />
      <div className="mt-5 sm:mt-8">
        <InvestigateWorkspace />
      </div>
    </div>
  );
}
