import type { Video } from "@/lib/types";
import { VideoCard } from "./VideoCard";

export function VideoGrid({ videos, className = "" }: { videos: Video[]; className?: string }) {
  return (
    <div className={`grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {videos.map((v) => <div key={v.id} data-reveal="fade" className="min-w-0"><VideoCard video={v} /></div>)}
    </div>
  );
}
