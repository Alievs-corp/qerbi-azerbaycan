import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteSubmission, setSubmissionStatus } from "@/app/actions/submissions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { type FileType, formatSize, groupOf } from "@/lib/file-rules";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { STATUSES, type Status } from "@/lib/submission-rules";

export const metadata: Metadata = { title: "Müraciət" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const s = id ? await prisma.submission.findUnique({ where: { id }, include: { files: { orderBy: { createdAt: "asc" } } } }) : null;
  if (!s) notFound();
  const rows: [string, React.ReactNode][] = [
    ["Növ", s.kind],
    ["Telefon", <a key="t" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="underline hover:text-teal">{s.phone}</a>],
    ["E-poçt", s.email && <a key="e" href={`mailto:${s.email}`} className="underline hover:text-teal">{s.email}</a>],
    ["Kənd / mahal", s.place],
    ["Link", s.link && <a key="l" href={s.link} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline hover:text-teal">{s.link}</a>],
    ["YouTube", s.youtube && <a key="y" href={s.youtube} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline hover:text-teal">{s.youtube}</a>],
    ["Göndərilib", s.createdAt.toLocaleString("az-Latn-AZ", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Baku" })],
  ];
  return (
    <>
      <p className="text-sm"><Link href="/admin/muracietler/" className="underline hover:text-teal">Müraciətlər</Link> / {s.name}</p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-display text-4xl">{s.name}</h1>
        <DeleteButton action={deleteSubmission.bind(null, s.id)} label="Müraciəti sil" confirmText={`"${s.name}" müraciəti və faylları silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <p className="mt-2 text-ink/70">Status: <strong>{STATUSES[s.status as Status] ?? s.status}</strong></p>

      <dl className="mt-8 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-[10rem_1fr]">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-sm text-ink/60">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 font-display text-2xl">Təsvir</h2>
      <p className="mt-3 max-w-3xl whitespace-pre-line rounded-2xl bg-white p-5 ring-1 ring-ink/10">{s.description}</p>

      {s.files.length > 0 && (
        <>
          <h2 className="mt-10 font-display text-2xl">Fayllar</h2>
          <ul className="mt-3 grid max-w-3xl gap-4 sm:grid-cols-2">
            {s.files.map((f) => {
              const src = `/admin/files/${f.id}/`;
              const group = groupOf(f.type as FileType);
              return (
                <li key={f.id} className="grid content-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink/10">
                  {group === "video" && <video src={src} controls preload="metadata" className="aspect-video w-full bg-black" />}
                  {/* Most browsers cannot show an iPhone HEIC photo. */}
                  {group === "image" && f.type !== "heic" && (
                    <a href={src} target="_blank" rel="noopener"><img src={src} alt={f.name} loading="lazy" className="aspect-video w-full object-contain" /></a>
                  )}
                  <p className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 break-words">{f.name} <span className="text-ink/60">({formatSize(f.size)})</span></span>
                    <a href={`${src}?download`} className="shrink-0 font-semibold underline hover:text-teal">Endir</a>
                  </p>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <h2 className="mt-10 font-display text-2xl">Statusu dəyiş</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.entries(STATUSES) as [Status, string][]).map(([key, label]) => (
          <form key={key} action={setSubmissionStatus.bind(null, s.id, key)}>
            <button disabled={s.status === key} className="rounded-full border border-ink/25 px-4 py-2 text-sm font-semibold hover:border-pine hover:bg-pine hover:text-paper disabled:border-pine disabled:bg-pine disabled:text-paper disabled:opacity-100">
              {label}
            </button>
          </form>
        ))}
      </div>
    </>
  );
}
