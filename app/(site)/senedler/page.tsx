import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { getPage } from "@/lib/content";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/senedler/", "Sənədlər və arxiv");

export default function Page() {
  return <EmptySection page={getPage("senedler")} />;
}
