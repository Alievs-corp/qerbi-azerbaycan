import type { ReactNode } from "react";
import { FULL_WIDTH, photo } from "@/lib/photo";
import { focusStyle } from "@/lib/focus";
import { Scramble } from "./Scramble";
import { Letters } from "./Letters";

type Props = { title: string; eyebrow?: string; lead?: string; image?: string; children?: ReactNode };

/** Full-bleed photograph with the title in capitals at the top left and a short caps lead at the bottom. */
export function PageHero({ title, eyebrow, lead, image = "/media/landscapes/dereleyez.jpg", children }: Props) {
  return (
    <header className="relative isolate flex min-h-[78svh] flex-col justify-between overflow-hidden px-5 pb-10 pt-32 md:px-10 md:pb-12 md:pt-40">
      <img {...photo(image, FULL_WIDTH)} alt="" fetchPriority="high" style={focusStyle(image)} className="graded absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="photo-shade absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-[90rem]">
        {eyebrow && <p data-reveal="rise" data-shown="" className="eyebrow mb-5">{eyebrow}</p>}
        <h1 data-reveal="letters" aria-label={title} data-shown="" className="hero-title max-w-5xl"><Letters text={title} /></h1>
      </div>
      <div className="mx-auto mt-16 w-full max-w-[90rem]">
        {lead && <p className="lead-caps max-w-xl text-bone/90"><Scramble text={lead} /></p>}
        {children && <div data-reveal="rise" data-shown="" className="[--delay:300ms]">{children}</div>}
      </div>
    </header>
  );
}
