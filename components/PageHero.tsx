import type { ReactNode } from "react";
import { withBase } from "@/lib/base";
import { DisplayTitle } from "./DisplayTitle";

type Props = { title: string; lead?: string; image?: string; accents?: number[]; children?: ReactNode };

/** Full-bleed photographic page header with the poster title. */
export function PageHero({ title, lead, image = "/media/landscapes/hero-2.jpg", accents, children }: Props) {
  return (
    <header className="relative isolate overflow-hidden bg-pine text-paper">
      <img src={withBase(image)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-pine via-pine/40 to-pine/10" />
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-40 md:px-10 md:pb-20 md:pt-48">
        <DisplayTitle as="h1" text={title} accents={accents} />
        {lead && <p className="mt-6 max-w-xl text-lg text-paper/85">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
