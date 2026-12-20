import type { ReactNode } from "react";
import { withBase } from "@/lib/base";
import { CloudEdge } from "./CloudEdge";

type Props = { title: string; eyebrow?: string; lead?: string; image?: string; children?: ReactNode };

/** Full-bleed warm photo with a centred serif title; its lower edge clouds over into the page. */
export function PageHero({ title, eyebrow, lead, image = "/media/landscapes/hero-2.jpg", children }: Props) {
  return (
    <header className="relative isolate overflow-hidden px-5 pb-44 pt-44 text-center md:pb-52 md:pt-52">
      <img src={withBase(image)} alt="" className="warm absolute inset-0 -z-30 h-full w-full object-cover" />
      <div className="photo-shade absolute inset-0 -z-20" />
      <CloudEdge />
      <div className="mx-auto max-w-5xl">
        {eyebrow && <><p className="eyebrow">{eyebrow}</p><span className="rule" /></>}
        <h1 className="hero-title text-[clamp(2.4rem,8vw,6.5rem)]">{title}</h1>
        {lead && <p className="mx-auto mt-6 max-w-2xl font-display text-[clamp(1.3rem,2.2vw,1.75rem)] leading-snug">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
