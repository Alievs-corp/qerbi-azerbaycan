"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import type { AdView } from "@/lib/types";

/** A silent, repeating video. It loads and plays only while it is on screen, and waits for the button if the visitor asks for less motion. */
function AdVideo({ src, poster, name }: { src: string; poster?: string; name: string }) {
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
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} className="h-full w-full object-contain" />
      {!failed && (
        <button type="button" onClick={toggle} aria-label={playing ? "Reklam videosunu dayandır" : "Reklam videosunu oynat"}
          className="absolute bottom-2 right-2 z-20 flex size-9 cursor-pointer items-center justify-center rounded-full bg-coal/75 text-bone transition-colors duration-300 hover:bg-amber hover:text-coal focus-visible:bg-amber focus-visible:text-coal">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current"><path d={playing ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M8 5v14l11-7z"} /></svg>
        </button>
      )}
    </>
  );
}

/** One ad in a frame of its place's shape, marked "Reklam". The whole ad shows; one of another shape leaves empty edges. */
export function AdMedia({ ad, shape }: { ad: AdView; shape: "wide" | "tall" }) {
  return (
    <div>
      <p className="caps mb-2 text-[0.7rem] opacity-70">Reklam</p>
      <div className={`relative overflow-hidden rounded-md bg-smoke ${shape === "wide" ? "aspect-[4/1]" : "aspect-[1/2]"}`}>
        {ad.src ? <AdVideo src={ad.src} poster={ad.poster} name={ad.name} />
          : ad.image && <img src={withBase(ad.image)} alt={ad.name} loading="lazy" className="h-full w-full object-contain" />}
        {ad.link && (
          <a href={ad.link} target="_blank" rel="noopener noreferrer sponsored" className="absolute inset-0 z-10">
            <span className="sr-only">{ad.name} (yeni pəncərədə açılır)</span>
          </a>
        )}
      </div>
    </div>
  );
}
