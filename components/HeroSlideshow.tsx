"use client";

import { useEffect, useState } from "react";
import { FULL_WIDTH, photo } from "@/lib/photo";
import { focusStyle } from "@/lib/focus";

type Props = { images: string[]; interval?: number; className?: string; numbered?: boolean };

/**
 * Full-bleed background photos that slowly zoom and cross-fade. Holds the first photo when the visitor prefers reduced motion.
 * With `numbered`, a column of numbered circles on the right shows which photo is up and switches to another.
 */
export function HeroSlideshow({ images, interval = 7000, className = "", numbered = false }: Props) {
  const [active, setActive] = useState(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % images.length), interval);
    return () => clearInterval(timer);
  }, [images.length, interval, round]);

  return (
    <>
      {/* content-visibility stops the zoom while the cover is off screen. */}
      <div aria-hidden="true" className={`absolute inset-0 overflow-hidden [content-visibility:auto] ${className || "-z-10"}`}>
        {images.map((src, i) => (
          <img key={src} {...photo(src, FULL_WIDTH)} alt="" data-active={i === active}
            loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "low"}
            className={`kenburns graded absolute inset-0 h-full w-full object-cover transition-opacity duration-[2000ms] ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}
            style={{ animationDelay: `${-i * 5}s`, ...focusStyle(src) }} />
        ))}
      </div>
      {numbered && images.length > 1 && (
        <div role="group" aria-label="Fotolar" className="absolute right-5 top-1/2 z-10 grid -translate-y-1/2 gap-2 md:right-10">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Foto ${i + 1}`} aria-pressed={i === active}
              onClick={() => { setActive(i); setRound((r) => r + 1); }}
              className={`grid size-7 place-items-center rounded-full border text-[0.75rem] transition-colors ${i === active ? "border-amber bg-amber text-coal" : "border-bone/40 bg-coal/25 text-bone/70 backdrop-blur-sm hover:border-bone hover:text-bone"}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
