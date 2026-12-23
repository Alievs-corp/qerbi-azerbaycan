import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Foto və video" };

export default function Page() {
  return <EmptySection page={getPage("foto-video")} />;
}
