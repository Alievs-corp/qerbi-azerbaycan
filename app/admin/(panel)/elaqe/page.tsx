import type { Metadata } from "next";
import Link from "next/link";
import { updateContact } from "@/app/actions/contact";
import { AdminForm } from "@/components/admin/AdminForm";
import { CONTACT_FIELDS } from "@/components/admin/forms";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Əlaqə məlumatları" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const row = await prisma.contact.findUnique({ where: { id: 1 } });
  const { phone, whatsapp, email, address, instagram, facebook, youtube, tiktok, telegram, otherSocial } = row ?? DEFAULT_CONTACT;
  return (
    <>
      <h1 className="font-display text-4xl">Əlaqə məlumatları</h1>
      <p className="mt-2 max-w-2xl text-ink/70">Bunlar Əlaqə səhifəsində, saytın aşağı hissəsində, mobil menyuda və material göndərmə formasında görünür. Sosial şəbəkə linkləri Əlaqə səhifəsində və saytın aşağı hissəsində çıxır.</p>
      <Link href="/elaqe/" className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
      <AdminForm fields={CONTACT_FIELDS} action={updateContact} submitLabel="Dəyişiklikləri saxla" cancelHref="/admin/"
        initial={{ phone, whatsapp, email, address, instagram, facebook, youtube, tiktok, telegram, otherSocial }} />
    </>
  );
}
