"use client";

import Link from "next/link";
import { useState } from "react";
import { withBase } from "@/lib/base";
import type { ShowcaseRegion } from "@/lib/showcase";

/** Region names set large over a landscape; hovering or focusing a name swaps the photo and shows its note. */
export function RegionShowcase({ regions, images }: { regions: ShowcaseRegion[]; images: string[] }) {
  const [active, setActive] = useState(0);
  const photo = active % images.length;
  return (
    <section className="relative isolate overflow-hidden bg-pine text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {images.map((src, i) => (
          <img key={src} src={withBase(src)} alt="" loading="lazy" data-active={i === photo}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === photo ? "opacity-45" : "opacity-0"}`} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-pine via-pine/70 to-pine/20" />
      </div>
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-4xl md:text-5xl">Mahallar</h2>
          <Link href="/mahallar/" className="text-chamomile underline-offset-4 hover:underline">Mahallar və kəndlər</Link>
        </div>
        <ul className="mt-12 flex max-w-5xl flex-wrap gap-x-7 gap-y-2 md:gap-x-10">
          {regions.map((r, i) => (
            <li key={r.slug}>
              <Link href={`/mahallar/${r.slug}/`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                className={`font-display text-3xl leading-tight transition-colors duration-300 md:text-5xl ${i === active ? "text-chamomile" : "text-paper/55 hover:text-chamomile"}`}>
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="mt-10 max-w-xl border-l-2 border-chamomile pl-4 text-lg text-paper/85">
          {regions[active]?.note}
        </p>
      </div>
    </section>
  );
}
