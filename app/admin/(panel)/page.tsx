import Link from "next/link";
import { prisma } from "@/lib/db";
import { STATUSES } from "@/lib/submission-rules";
import { visitorCounts } from "@/lib/visits";

export const dynamic = "force-dynamic";


export default async function Dashboard() {
  const [articles, people, regions, settlements, videos, newSubs, latest, viewSum, mostRead, visitors] = await Promise.all([
    prisma.article.count(), prisma.person.count(), prisma.region.count(), prisma.settlement.count(), prisma.video.count(),
    prisma.submission.count({ where: { status: "yeni" } }),
    prisma.submission.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.article.aggregate({ _sum: { views: true } }),
    prisma.article.findMany({
      where: { views: { gt: 0 } }, orderBy: [{ views: "desc" }, { id: "desc" }], take: 5,
      select: { id: true, title: true, views: true },
    }),
    visitorCounts(),
  ]);
  const totalViews = viewSum._sum.views ?? 0;
  const stats = [
    { label: "Məqalə", value: articles, href: "/admin/meqaleler/" },
    { label: "Şəxsiyyət", value: people, href: "/admin/sexsiyyetler/" },
    { label: "Mahal", value: regions, href: "/admin/mahallar/" },
    { label: "Kənd", value: settlements, href: "/admin/mahallar/" },
    { label: "Video", value: videos, href: "/admin/videolar/" },
    { label: "Yeni müraciət", value: newSubs, href: "/admin/muracietler/" },
  ];
  return (
    <>
      <h1 className="font-display text-4xl">Panel</h1>
      <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-6">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border-t-2 border-ink pt-3 hover:border-teal">
            <dd className="font-display text-4xl">{s.value}</dd>
            <dt className="text-sm text-ink/70">{s.label}</dt>
          </Link>
        ))}
      </dl>
      <div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="font-display text-2xl">Ən çox oxunan məqalələr</h2>
        {totalViews > 0 && <p className="text-sm text-ink/70">{`Cəmi ${totalViews} baxış`}</p>}
      </div>
      {mostRead.length === 0 ? (
        <p className="mt-3 text-ink/70">Hələ baxış yoxdur. Ziyarətçilər məqalələri açdıqca burada görünəcək.</p>
      ) : (
        <ol className="mt-4 divide-y divide-ink/15">
          {mostRead.map((a) => (
            <li key={a.id} className="flex justify-between gap-4 py-3">
              <Link href={`/admin/meqaleler/${a.id}/`} className="hover:underline">{a.title}</Link>
              <span className="whitespace-nowrap text-sm tabular-nums text-ink/60">{`${a.views} baxış`}</span>
            </li>
          ))}
        </ol>
      )}
      <h2 className="mt-12 font-display text-2xl">Son müraciətlər</h2>
      {latest.length === 0 ? (
        <p className="mt-3 text-ink/70">Hələ müraciət yoxdur. «Material göndər» formasından gələnlər burada görünəcək.</p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/15">
          {latest.map((s) => (
            <li key={s.id} className="flex justify-between gap-4 py-3">
              <Link href={`/admin/muracietler/${s.id}/`} className="hover:underline">{s.name} — {s.kind}</Link>
              <span className="text-sm text-ink/60">{STATUSES[s.status as keyof typeof STATUSES] ?? s.status}</span>
            </li>
          ))}
        </ul>
      )}
      <section aria-labelledby="visitors" className="mt-12 max-w-md rounded-2xl bg-pine px-5 py-4 text-paper">
        <h2 id="visitors" className="font-display text-lg">Saytın ziyarətçiləri</h2>
        <dl className="mt-3 grid grid-cols-3 gap-4">
          {[["Bu gün", visitors.today], ["Son 30 gün", visitors.month], ["Cəmi", visitors.total]].map(([label, value]) => (
            <div key={label} className="flex flex-col">
              <dd className="font-display text-2xl tabular-nums">{value}</dd>
              <dt className="text-sm text-paper/80">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-paper/80">Cəmi: sayğac işə düşəndən bəri bütün vaxt. Eyni brauzer gündə bir dəfə sayılır, admin sayılmır.</p>
      </section>
    </>
  );
}
