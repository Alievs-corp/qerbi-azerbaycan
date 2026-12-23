import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { isStatus, STATUSES } from "@/lib/submission-rules";

export const metadata: Metadata = { title: "Müraciətlər" };
export const dynamic = "force-dynamic";

const fmt = (d: Date) => d.toLocaleString("az-Latn-AZ", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Baku" });

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const raw = (await searchParams).status ?? "";
  const status = isStatus(raw) ? raw : undefined;
  const [items, counts] = await Promise.all([
    prisma.submission.findMany({ where: status ? { status } : undefined, orderBy: { createdAt: "desc" } }),
    prisma.submission.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s?: string) => counts.filter((c) => !s || c.status === s).reduce((n, c) => n + c._count, 0);
  const tabs: [string | undefined, string][] = [[undefined, "Hamısı"], ...Object.entries(STATUSES)];
  return (
    <>
      <h1 className="font-display text-4xl">Müraciətlər</h1>
      <nav aria-label="Statusa görə" className="mt-6 flex flex-wrap gap-2">
        {tabs.map(([s, label]) => (
          <Link key={label} href={s ? `/admin/muracietler/?status=${s}` : "/admin/muracietler/"} aria-current={s === status ? "page" : undefined}
            className="rounded-full border border-ink/20 px-4 py-1.5 text-sm hover:border-ink aria-[current=page]:border-pine aria-[current=page]:bg-pine aria-[current=page]:text-paper">
            {label} ({count(s)})
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <p className="mt-8 text-ink/70">
          {status ? `"${STATUSES[status]}" statusunda müraciət yoxdur.` : "Hələ müraciət yoxdur. «Material göndər» və «Əlaqə» formalarından gələnlər burada görünəcək."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-ink/10">
          {items.map((s) => (
            <li key={s.id}>
              <Link href={`/admin/muracietler/${s.id}/`} className="grid gap-1 py-4 hover:bg-white/60 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-4">
                <span className="text-sm text-ink/60">{fmt(s.createdAt)}</span>
                <span>
                  <span className={s.status === "yeni" ? "font-bold" : "font-medium"}>{s.name}</span>
                  <span className="text-ink/60"> · {s.kind}{s.place ? ` · ${s.place}` : ""}</span>
                  <span className="mt-0.5 block truncate text-sm text-ink/70">{s.description}</span>
                </span>
                <span className="text-sm text-ink/70">{STATUSES[s.status as keyof typeof STATUSES] ?? s.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
