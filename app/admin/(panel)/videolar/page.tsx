import type { Metadata } from "next";
import Link from "next/link";
import { withBase } from "@/lib/base";
import { getPhotos, getVideos } from "@/lib/content";
import { youtubeThumb } from "@/lib/youtube";

export const metadata: Metadata = { title: "Foto və video" };
export const dynamic = "force-dynamic";

type Row = { href: string; thumb?: string; title: string; place?: string };

function List({ heading, rows, empty }: { heading: string; rows: Row[]; empty: string }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl">{heading}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-ink/70">{empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10">
          {rows.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="flex items-center gap-4 py-3 hover:bg-white/60">
                {r.thumb ? (
                  <img src={r.thumb} alt="" loading="lazy" className="aspect-video w-24 shrink-0 bg-teal/20 object-cover" />
                ) : (
                  <span aria-hidden="true" className="aspect-video w-24 shrink-0 bg-teal/20" />
                )}
                <span className="min-w-0 break-words font-display text-lg">{r.title}</span>
                {r.place && <span className="text-sm text-ink/60">{r.place}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const button = "bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal";

export default async function Page() {
  const [photos, videos] = await Promise.all([getPhotos(), getVideos()]);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Foto və video</h1>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/videolar/foto/yeni/" className={button}>Yeni foto</Link>
          <Link href="/admin/videolar/yeni/" className={button}>Yeni video</Link>
        </div>
      </div>
      <List heading="Fotolar" empty="Hələ foto yoxdur. İlk fotonu əlavə edəndə o, «Foto və video» səhifəsində görünəcək."
        rows={photos.map((p) => ({ href: `/admin/videolar/foto/${p.id}/`, thumb: withBase(p.image), title: p.title, place: p.place }))} />
      <List heading="Videolar" empty="Hələ video yoxdur. İlk videonu əlavə edəndə o, «Foto və video» səhifəsində və ana səhifədə görünəcək."
        rows={videos.map((v) => ({ href: `/admin/videolar/${v.id}/`, thumb: v.youtubeId ? youtubeThumb(v.youtubeId) : v.poster && withBase(v.poster), title: v.title, place: v.place }))} />
    </>
  );
}
