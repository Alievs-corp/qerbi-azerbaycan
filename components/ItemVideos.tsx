import { VideoCard } from "./VideoCard";

/** The YouTube videos of one article, person, mahal or village (`title`), under its text. Nothing when there are none. */
export function ItemVideos({ videos = [], title, className = "" }: { videos?: string[]; title: string; className?: string }) {
  if (!videos.length) return null;
  return (
    <section className={`mt-14 ${className}`}>
      <h2 data-reveal="rise" className="font-display text-3xl">{videos.length > 1 ? "Videolar" : "Video"}</h2>
      <div className={`mt-6 grid max-w-4xl gap-6 ${videos.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {videos.map((id, i) => (
          <div key={id} data-reveal="fade" className="min-w-0">
            <VideoCard video={{ id: i, youtubeId: id, title: videos.length > 1 ? `${title} (${i + 1})` : title }} untitled />
          </div>
        ))}
      </div>
    </section>
  );
}
