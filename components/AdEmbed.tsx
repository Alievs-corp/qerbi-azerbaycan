"use client";

import { useEffect, useRef, useState } from "react";
import { type Embed, EMBED_LABELS, playerSrc } from "@/lib/embed";
import { PlayButton } from "./PlayButton";

/** The player in the video's own shape. Instagram's is a card with text around the video, so it is taller. */
function shapeOf(e: Embed, wide: boolean) {
  const ratio = e.network === "instagram" ? 1 / 2 : e.upright ? 9 / 16 : 16 / 9;
  return { aspectRatio: ratio, maxWidth: wide ? `${ratio * (e.upright ? 34 : 24)}rem` : undefined };
}

/**
 * A video on a social network, in that network's player. Nothing is loaded from it until the ad is on screen. For people who
 * ask for less motion it does not start by itself.
 */
export function AdEmbed({ embed, name, wide }: { embed: Embed; name: string; wide: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState("");
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSrc(playerSrc(embed, embed.autoplay && !calm));
      seen.disconnect();
    }, { threshold: 0.25 });
    seen.observe(el);
    return () => seen.disconnect();
  }, [embed]);

  return (
    <div ref={box} style={shapeOf(embed, wide)} className="relative mx-auto w-full overflow-hidden rounded-md bg-smoke">
      {src && !stopped && (
        <iframe src={src} title={`${name} (${EMBED_LABELS[embed.network]})`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
      )}
      {/* The players that start by themselves show no controls here, so the ad has its own. */}
      {embed.autoplay && src && <PlayButton playing={!stopped} onClick={() => { setStopped(!stopped); setSrc(playerSrc(embed, true)); }} />}
    </div>
  );
}
