"use client";

import Link from "next/link";
import { useState } from "react";
import { withBase } from "@/lib/base";
import { focusStyle } from "@/lib/focus";
import type { ShowcaseRegion } from "@/lib/showcase";
import { Letters } from "./Letters";

/** Region names set large in capitals over a landscape; hovering or focusing a name swaps the photo and shows its note. */
export function RegionShowcase({ regions, images }: { regions: ShowcaseRegion[]; images: string[] }) {
  const [active, setActive] = useState(0);
  const photo = active % images.length;
  return (
    <section className="relative isolate overflow-hidden bg-coal text-bone">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {images.map((src, i) => (
          <img key={src} src={withBase(src)} alt="" loading="lazy" data-active={i === photo} style={focusStyle(src)}
            className={`graded absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === photo ? "opacity-55" : "opacity-0"}`} />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(10_10_9/0.94)_25%,rgb(10_10_9/0.55)_62%,rgb(10_10_9/0.2))]" />
      </div>
      <div className="mx-auto max-w-[95rem] px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal="rise" className="eyebrow">İrəvan xanlığı və ətrafı</p>
            <h2 data-reveal="letters" aria-label="Mahallar" className="display-title mt-4"><Letters text="Mahallar" /></h2>
          </div>
          <Link data-reveal="rise" href="/mahallar/" className="btn-line">Mahallar və kəndlər →</Link>
        </div>
        <ul data-reveal="up" className="mt-14 flex max-w-6xl flex-wrap gap-x-6 gap-y-1 md:gap-x-9">
          {regions.map((r, i) => (
            <li key={r.slug}>
              <Link href={`/mahallar/${r.slug}/`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                className={`nav-link text-2xl font-medium uppercase leading-[1.18] md:text-[2.4rem] ${i === active ? "text-bone" : "text-bone/30"}`}>
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
        <p data-reveal="rise" aria-live="polite" className="lead-caps mt-12 max-w-md border-l border-amber pl-4 text-bone/85">
          {regions[active]?.note}
        </p>
      </div>
    </section>
  );
}
