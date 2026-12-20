import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Sənədlər və arxiv" };

export default function Page() {
  return <EmptySection page={getPage("senedler")} />;
}
