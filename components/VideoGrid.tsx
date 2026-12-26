import type { Video } from "@/lib/types";
import { VideoCard } from "./VideoCard";
import { type YoutubeItem, YoutubeLinks } from "./YoutubeLinks";

/** Uploaded videos as players, then the ones on YouTube as links. */
export function VideoGrid({ videos, className = "" }: { videos: Video[]; className?: string }) {
  const files = videos.filter((v) => v.src);
  const links = videos.filter((v): v is Video & YoutubeItem => !!v.youtubeId);
  return (
    <div className={`grid gap-12 ${className}`}>
      {files.length > 0 && (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((v) => <div key={v.id} data-reveal="fade" className="min-w-0"><VideoCard video={v} /></div>)}
        </div>
      )}
      {links.length > 0 && <YoutubeLinks items={links} />}
    </div>
  );
}
