import { getVideos } from "@/lib/content";
import { DisplayTitle } from "./DisplayTitle";
import { VideoGrid } from "./VideoGrid";

/** The videos chosen for this page (its path in the menu), at its bottom. Nothing when there are none. */
export async function PageVideos({ page }: { page: string }) {
  const videos = await getVideos(page);
  if (!videos.length) return null;
  return (
    <section className="mx-auto max-w-[95rem] px-5 pb-16 md:px-10 md:pb-24">
      <DisplayTitle text="Videolar" className="border-t border-bone/25 pt-12 text-[clamp(1.8rem,3.5vw,3rem)]" />
      <VideoGrid videos={videos} className="mt-10" />
    </section>
  );
}
