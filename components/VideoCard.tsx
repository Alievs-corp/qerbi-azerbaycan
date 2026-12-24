"use client";

import { useState } from "react";
import type { Video } from "@/lib/types";
import { youtubePlayer, youtubeThumb } from "@/lib/youtube";

/** The clicked button is gone once the player opens, so the player takes the keyboard focus. */
const focusPlayer = (el: HTMLIFrameElement | null) => el?.focus();

/** A still from the video with a play button; the YouTube player itself is loaded only when it is pressed. */
export function VideoCard({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="text-bone">
      <div className="photo-in relative aspect-video overflow-hidden rounded-md bg-smoke">
        {playing ? (
          <iframe ref={focusPlayer} src={youtubePlayer(video.youtubeId)} title={video.title} className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Videonu oynat: ${video.title}`} className="group block h-full w-full cursor-pointer">
            <img src={youtubeThumb(video.youtubeId)} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span aria-hidden="true" className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-coal/75 text-bone transition-colors duration-300 group-hover:bg-amber group-hover:text-coal group-focus-visible:bg-amber group-focus-visible:text-coal">
              <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-current"><path d="M7 4.5v15l12-7.5z" /></svg>
            </span>
          </button>
        )}
      </div>
      <h3 className="mt-3 break-words font-display text-xl leading-[1.18] md:text-[1.4rem]">{video.title}</h3>
      {video.place && <p className="caps mt-2 opacity-70">{video.place}</p>}
      {video.description && <p className="mt-2 whitespace-pre-line text-[0.95rem] text-bone/70">{video.description}</p>}
    </article>
  );
}
