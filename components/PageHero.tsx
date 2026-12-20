import type { ReactNode } from "react";
import { withBase } from "@/lib/base";
import type { Tone } from "@/lib/tones";
import { DisplayTitle } from "./DisplayTitle";

type Props = { title: string; lead?: string; image?: string; tone?: Tone; children?: ReactNode };

/** Full-bleed photo header washed in the page's section colour. */
export function PageHero({ title, lead, image = "/media/landscapes/hero-2.jpg", tone = "nar", children }: Props) {
  return (
    <header data-page-tone={tone} data-tone={tone} className="relative isolate overflow-hidden rounded-b-[2rem] bg-pine text-paper md:rounded-b-[2.5rem]">
      <img src={withBase(image)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="hero-wash absolute inset-0 -z-10" />
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-36 md:px-10 md:pb-20 md:pt-44">
        <DisplayTitle as="h1" text={title} className="text-white" />
        {lead && <p className="mt-6 max-w-xl text-lg text-paper/90">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
