import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Tarixi xəritələr" };

export default function Page() {
  return <EmptySection page={getPage("xeriteler")} />;
}
