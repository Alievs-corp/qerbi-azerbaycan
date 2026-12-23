"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Holds its photo halfway down the window, below the header, while the text beside it scrolls. CSS cannot centre a sticky box
 * of unknown height, so the height is measured into --h; until then, or for a very tall photo, it sits just under the header.
 * The photo is mounted like an archive print: a thin frame, and a caption that says what is being read once the heading is gone.
 */
export function StickyPhoto({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => el.style.setProperty("--h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ "--h": "100dvh" } as CSSProperties} className="md:sticky md:top-[max(7rem,calc(50dvh+3.25rem-var(--h)/2))] md:self-start">
      <figure data-reveal="rise" className="rounded-lg border border-bone/20 bg-coal p-2.5 md:p-3">
        {children}
        {/* Repeats the page heading, so it is for the eye only; on phones the heading is right above. */}
        <figcaption aria-hidden="true" className="caps hidden justify-between gap-4 px-0.5 pb-0.5 pt-3 md:flex">
          <span className="line-clamp-2">{title}</span>
          {note && <span className="shrink-0 text-bone/60">{note}</span>}
        </figcaption>
      </figure>
    </div>
  );
}
