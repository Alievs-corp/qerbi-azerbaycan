"use client";

import Link from "next/link";
import { useState } from "react";
import { FULL_WIDTH, photo } from "@/lib/photo";
import { focusStyle } from "@/lib/focus";
import type { ShowcaseRegion } from "@/lib/showcase";
import { Letters } from "./Letters";

/**
 * Region names set large in capitals; hovering or focusing a name brings up that region's own photo and its note.
 * Only the photo in view is loaded at first; the rest follow once the pointer or focus enters the section.
 */
export function RegionShowcase({ regions }: { regions: ShowcaseRegion[] }) {
  const [active, setActive] = useState(0);
  const [warm, setWarm] = useState(false);
  return (
    <section onMouseEnter={() => setWarm(true)} onFocus={() => setWarm(true)} className="grid content-center md:min-h-[95svh] relative isolate overflow-clip bg-coal py-14 text-bone md:py-32">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="parallax absolute inset-0 h-full w-full">
        {regions.map((r, i) => (warm || i === active) && (
          <img key={r.slug} {...photo(r.image, FULL_WIDTH)} alt="" loading="lazy" data-active={i === active} style={focusStyle(r.image)}
            className={`graded absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === active ? "opacity-85" : "opacity-0"}`} />
        ))}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(10_10_9/0.8)_15%,rgb(10_10_9/0.45)_60%,rgb(10_10_9/0.1))]" />
      </div>
      <div className="scene-text mx-auto w-full max-w-[95rem] px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal="rise" className="eyebrow">İrəvan xanlığı və ətrafı</p>
            <h2 data-reveal="letters" aria-label="Mahallar" className="display-title mt-4"><Letters text="Mahallar" /></h2>
          </div>
          <Link data-reveal="rise" href="/mahallar/" className="btn-line">Mahallar və kəndlər →</Link>
        </div>
        <ul data-reveal="up" className="mt-8 flex max-w-6xl md:mt-14 flex-wrap gap-x-6 gap-y-1 md:gap-x-9">
          {regions.map((r, i) => (
            <li key={r.slug}>
              <Link href={`/mahallar/${r.slug}/`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                className={`nav-link text-2xl font-medium uppercase leading-[1.18] md:text-[2.4rem] ${i === active ? "text-bone" : "text-bone/55"}`}>
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
        <p data-reveal="rise" aria-live="polite" className="lead-caps mt-8 max-w-md md:mt-12 border-l border-amber pl-4 text-bone/85">
          {regions[active]?.note}
        </p>
      </div>
    </section>
  );
}
