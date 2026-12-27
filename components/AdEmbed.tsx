"use client";

import { useEffect, useRef, useState } from "react";
import { type Embed, EMBED_LABELS, playerSrc } from "@/lib/embed";
import { PlayButton } from "./PlayButton";

/** Sizes the player to cover a frame of this shape (width / height); what sticks out is cut off. Instagram's is a card with text, so it is fitted instead. */
function cover(e: Embed, frame: number) {
  const video = e.network === "instagram" ? frame : e.upright ? 9 / 16 : 16 / 9;
  return { width: `${Math.max(1, video / frame) * 100}%`, height: `${Math.max(1, frame / video) * 100}%` };
}

/**
 * A video on a social network, in that network's player. Nothing is loaded from it until the ad is on screen. For people who
 * ask for less motion it does not start by itself.
 */
export function AdEmbed({ embed, name, frame }: { embed: Embed; name: string; frame: number }) {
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
    <div ref={box} className="absolute inset-0">
      {src && !stopped && (
        <iframe src={src} title={`${name} (${EMBED_LABELS[embed.network]})`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
          style={cover(embed, frame)} className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 border-0" />
      )}
      {/* The players that start by themselves show no controls here, so the ad has its own. */}
      {embed.autoplay && src && <PlayButton playing={!stopped} onClick={() => { setStopped(!stopped); setSrc(playerSrc(embed, true)); }} />}
    </div>
  );
}
