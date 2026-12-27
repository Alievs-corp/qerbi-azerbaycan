"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { parseEmbed } from "@/lib/embed";
import { withBase } from "@/lib/base";
import type { AdView } from "@/lib/types";
import { AdEmbed } from "./AdEmbed";
import { PlayButton } from "./PlayButton";

/** A silent, repeating video. It loads and plays only while it is on screen, and waits for the button if the visitor asks for less motion. */
function AdVideo({ src, poster, name, className }: { src: string; poster?: string; name: string; className: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  function play() {
    const v = video.current;
    if (!v) return;
    // Browsers only let a silent video start by itself, and the server's HTML cannot carry `muted`.
    v.muted = true;
    v.play().catch(() => setPlaying(false));
  }

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause();
      else if (!stopped.current) play();
    }, { threshold: 0.25 });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);

  function toggle() {
    stopped.current = playing;
    if (playing) video.current?.pause();
    else play();
  }

  return (
    <>
      <video ref={video} src={withBase(src)} poster={poster && withBase(poster)} aria-label={name} muted loop playsInline preload={poster ? "none" : "metadata"}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} className={className} />
      {!failed && <PlayButton playing={playing} onClick={toggle} />}
    </>
  );
}

/** One ad, whole and in its own shape: nothing is cut off and nothing is left empty around it. In a wide place an ad that is not wide is held to a sensible height. */
export function AdMedia({ ad, shape }: { ad: AdView; shape: "wide" | "tall" }) {
  const embed = useMemo(() => (ad.embed ? parseEmbed(ad.embed) : null), [ad.embed]);
  const fit = `block h-auto w-full object-contain ${shape === "wide" ? "max-h-[24rem]" : ""}`;
  const link = ad.link && { href: ad.link, target: "_blank", rel: "noopener noreferrer sponsored" };
  return (
    <div>
      <div className="relative overflow-hidden rounded-md">
        {ad.src ? <AdVideo src={ad.src} poster={ad.poster} name={ad.name} className={fit} />
          : ad.image ? <img src={withBase(ad.image)} alt={ad.name} loading="lazy" className={fit} />
          : embed && <AdEmbed embed={embed} name={ad.name} wide={shape === "wide"} />}
        {link && !embed && <a {...link} className="absolute inset-0 z-10"><span className="sr-only">{ad.name} (yeni pəncərədə açılır)</span></a>}
      </div>
      {/* A network's player takes the clicks itself, so the link goes under it. */}
      {link && embed && (
        <a {...link} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">Ətraflı<span className="sr-only">: {ad.name} (yeni pəncərədə açılır)</span> ↗</a>
      )}
    </div>
  );
}
