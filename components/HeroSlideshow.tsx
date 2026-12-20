"use client";

import { useEffect, useState } from "react";
import { withBase } from "@/lib/base";

type Props = { images: string[]; interval?: number; className?: string };

/** Full-bleed background photos that slowly zoom and cross-fade. Holds the first photo when the visitor prefers reduced motion. */
export function HeroSlideshow({ images, interval = 7000, className = "" }: Props) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % images.length), interval);
    return () => clearInterval(timer);
  }, [images.length, interval]);

  return (
    <div aria-hidden="true" className={`absolute inset-0 -z-10 overflow-hidden ${className}`}>
      {images.map((src, i) => (
        <img key={src} src={withBase(src)} alt="" data-active={i === active}
          loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "low"}
          className={`kenburns absolute inset-0 h-full w-full object-cover transition-opacity duration-[2000ms] ease-in-out ${i === active ? "opacity-75" : "opacity-0"}`}
          style={{ animationDelay: `${-i * 5}s` }} />
      ))}
    </div>
  );
}
