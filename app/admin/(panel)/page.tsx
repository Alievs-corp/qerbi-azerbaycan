import Link from "next/link";
import { prisma } from "@/lib/db";
import { STATUSES } from "@/lib/submission-rules";

export const dynamic = "force-dynamic";


export default async function Dashboard() {
  const [articles, people, regions, settlements, videos, newSubs, latest] = await Promise.all([
    prisma.article.count(), prisma.person.count(), prisma.region.count(), prisma.settlement.count(), prisma.video.count(),
    prisma.submission.count({ where: { status: "yeni" } }),
    prisma.submission.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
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
    </>
  );
}
