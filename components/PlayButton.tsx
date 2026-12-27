/** Stops or starts the video of an ad; sits in its corner, above the ad's link. */
export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={playing ? "Reklam videosunu dayandır" : "Reklam videosunu oynat"}
      className="absolute bottom-2 right-2 z-20 flex size-9 cursor-pointer items-center justify-center rounded-full bg-coal/75 text-bone transition-colors duration-300 hover:bg-amber hover:text-coal focus-visible:bg-amber focus-visible:text-coal">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current"><path d={playing ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M8 5v14l11-7z"} /></svg>
    </button>
  );
}
