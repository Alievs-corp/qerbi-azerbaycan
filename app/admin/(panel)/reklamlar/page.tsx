import type { Metadata } from "next";
import Link from "next/link";
import { AD_STATUS, adStatus, placesText } from "@/lib/ads";
import { withBase } from "@/lib/base";
import { prisma } from "@/lib/db";
import { youtubeId, youtubeThumb } from "@/lib/youtube";
import { EMBED_LABELS, parseEmbed } from "@/lib/embed";
import { bakuDay } from "@/lib/visits";

export const metadata: Metadata = { title: "Reklamlar" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const ads = await prisma.ad.findMany({ orderBy: { id: "desc" } });
  const today = bakuDay();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Reklamlar</h1>
        <Link href="/admin/reklamlar/yeni/" className="bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal">Yeni reklam</Link>
      </div>
      {ads.length === 0 ? (
        <p className="mt-8 text-ink/70">Hələ reklam yoxdur. İlk reklamı əlavə edəndə o, seçdiyiniz yerlərdə görünəcək.</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink/10">
          {ads.map((ad) => {
            const own = ad.image ?? ad.poster;
            const embed = ad.embed ? parseEmbed(ad.embed) : null;
            const yt = ad.embed && youtubeId(ad.embed);
            const thumb = own ? withBase(own) : yt ? youtubeThumb(yt) : null;
            const status = adStatus(ad, today);
            return (
              <li key={ad.id}>
                <Link href={`/admin/reklamlar/${ad.id}/`} className="flex items-center gap-4 py-3 hover:bg-white/60">
                  {thumb ? <img src={thumb} alt="" loading="lazy" className="aspect-video w-24 shrink-0 bg-teal/20 object-contain" />
                    : <span className="flex aspect-video w-24 shrink-0 items-center justify-center bg-teal/20 text-xs text-ink/70">{embed && EMBED_LABELS[embed.network]}</span>}
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-display text-lg">{ad.name}</span>
                    <span className="block text-sm text-ink/70">{placesText(ad.places)}</span>
                  </span>
                  <span className={`shrink-0 text-sm ${status === "live" ? "font-semibold text-teal" : "text-ink/70"}`}>{AD_STATUS[status]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
