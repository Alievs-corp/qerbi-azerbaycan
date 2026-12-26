import type { Metadata } from "next";
import { createPerson } from "@/app/actions/people";
import { AdminForm } from "@/components/admin/AdminForm";
import { PERSON_FIELDS } from "@/components/admin/forms";

export const metadata: Metadata = { title: "Yeni şəxsiyyət" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-4xl">Yeni şəxsiyyət</h1>
      <AdminForm fields={PERSON_FIELDS} action={createPerson} submitLabel="Şəxsiyyəti yarat" cancelHref="/admin/sexsiyyetler/"
        initial={{ name: "", slug: "", years: "", image: "", excerpt: "", body: "", videos: "" }} />
    </>
  );
}
