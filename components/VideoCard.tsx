"use client";

import { useState } from "react";
import { withBase } from "@/lib/base";
import type { Video } from "@/lib/types";
import { youtubePlayer, youtubeThumb } from "@/lib/youtube";

/** The clicked button is gone once the player opens, so the player takes the keyboard focus. */
const focusPlayer = (el: HTMLElement | null) => el?.focus();

/** An uploaded file in the browser's own player. Phone videos in a format this browser lacks can still be downloaded. */
function FilePlayer({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center text-[0.95rem]">
        <p>Bu video brauzerinizdə açılmadı.</p>
        <a href={`${withBase(src)}?download`} className="font-semibold underline underline-offset-4">Videonu yüklə</a>
      </div>
    );
  }
  return (
    <video ref={focusPlayer} src={withBase(src)} poster={poster && withBase(poster)} title={title} controls autoPlay playsInline tabIndex={0}
      onError={() => setFailed(true)} className="h-full w-full object-contain" />
  );
}

/** A still from the video with a play button; the player itself is loaded only when it is pressed. `untitled` leaves the title to screen readers. */
export function VideoCard({ video, untitled = false }: { video: Video; untitled?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const still = video.youtubeId ? youtubeThumb(video.youtubeId) : video.poster && withBase(video.poster);
  return (
    <article className="text-bone">
      <div className="photo-in relative aspect-video overflow-hidden rounded-md bg-smoke">
        {playing && video.src ? (
          <FilePlayer src={video.src} poster={video.poster} title={video.title} />
        ) : playing && video.youtubeId ? (
          <iframe ref={focusPlayer} src={youtubePlayer(video.youtubeId)} title={video.title} className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Videonu oynat: ${video.title}`} className="group block h-full w-full cursor-pointer">
            {still && <img src={still} alt="" loading="lazy" className={`h-full w-full ${video.youtubeId ? "object-cover" : "object-contain"}`} />}
            <span aria-hidden="true" className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-coal/75 text-bone transition-colors duration-300 group-hover:bg-amber group-hover:text-coal group-focus-visible:bg-amber group-focus-visible:text-coal">
              <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-current"><path d="M7 4.5v15l12-7.5z" /></svg>
            </span>
          </button>
        )}
      </div>
      {!untitled && <h3 className="mt-3 break-words font-display text-xl leading-[1.18] md:text-[1.4rem]">{video.title}</h3>}
      {video.place && <p className="caps mt-2 opacity-70">{video.place}</p>}
      {video.description && <p className="mt-2 whitespace-pre-line text-[0.95rem] text-bone/70">{video.description}</p>}
    </article>
  );
}
