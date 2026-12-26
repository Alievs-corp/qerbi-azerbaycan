import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createSettlement } from "@/app/actions/regions";
import { AdminForm } from "@/components/admin/AdminForm";
import { villageFields } from "@/components/admin/forms";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";

export const metadata: Metadata = { title: "Yeni kənd" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const r = id ? await prisma.region.findUnique({ where: { id } }) : null;
  if (!r) notFound();
  return (
    <>
      <p className="text-sm"><Link href={`/admin/mahallar/${r.id}/`} className="underline hover:text-teal">{r.name}</Link> / Yeni kənd</p>
      <h1 className="mt-2 font-display text-4xl">Yeni kənd</h1>
      <AdminForm fields={villageFields(r.slug)} action={createSettlement.bind(null, r.id)} submitLabel="Kəndi yarat" cancelHref={`/admin/mahallar/${r.id}/`}
        initial={{ name: "", slug: "", summary: "", body: "", status: "", image: "", videos: "" }} />
    </>
  );
}
