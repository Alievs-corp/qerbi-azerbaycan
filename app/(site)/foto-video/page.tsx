import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { getPage } from "@/lib/content";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/foto-video/", "Foto və video");

export default function Page() {
  return <EmptySection page={getPage("foto-video")} />;
}
