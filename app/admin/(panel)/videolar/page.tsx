import type { Metadata } from "next";
import Link from "next/link";
import { getVideos } from "@/lib/content";
import { youtubeThumb } from "@/lib/youtube";

export const metadata: Metadata = { title: "Videolar" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const videos = await getVideos();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Videolar</h1>
        <Link href="/admin/videolar/yeni/" className="bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal">Yeni video</Link>
      </div>
      {videos.length === 0 ? (
        <p className="mt-8 text-ink/70">Hələ video yoxdur. İlk videonu əlavə edəndə o, «Foto və video» səhifəsində və ana səhifədə görünəcək.</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink/10">
          {videos.map((v) => (
            <li key={v.id}>
              <Link href={`/admin/videolar/${v.id}/`} className="flex items-center gap-4 py-3 hover:bg-white/60">
                <img src={youtubeThumb(v.youtubeId)} alt="" className="aspect-video w-24 shrink-0 bg-teal/20 object-cover" />
                <span className="min-w-0 break-words font-display text-lg">{v.title}</span>
                {v.place && <span className="text-sm text-ink/60">{v.place}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
