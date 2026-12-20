import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Mənbələr və istinadlar" };

export default function Page() {
  return <TextPage page={getPage("menbeler")} image="/media/landscapes/hero-4.jpg" />;
}
