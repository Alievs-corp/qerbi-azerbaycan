import { YoutubeLinks } from "./YoutubeLinks";

/** The YouTube links of one article, person, mahal or village, under its text. Nothing when there are none. */
export function ItemVideos({ videos = [] }: { videos?: string[] }) {
  if (!videos.length) return null;
  return (
    <section className="mt-14">
      <h2 data-reveal="rise" className="font-display text-3xl">{videos.length > 1 ? "Videolar" : "Video"}</h2>
      <YoutubeLinks items={videos.map((youtubeId) => ({ youtubeId }))} className="mt-6" />
    </section>
  );
}
