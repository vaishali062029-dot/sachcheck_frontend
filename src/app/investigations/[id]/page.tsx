import type { Metadata } from "next";
import { InvestigationView } from "@/components/investigation/investigation-view";

export const metadata: Metadata = { title: "Investigation report" };

export default async function InvestigationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <InvestigationView id={decodeURIComponent(id)} />
    </div>
  );
}
