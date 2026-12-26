import type { Metadata } from "next";
import { createRegion } from "@/app/actions/regions";
import { AdminForm } from "@/components/admin/AdminForm";
import { REGION_FIELDS } from "@/components/admin/forms";

export const metadata: Metadata = { title: "Yeni mahal" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-4xl">Yeni mahal</h1>
      <AdminForm fields={REGION_FIELDS} action={createRegion} submitLabel="Mahalı yarat" cancelHref="/admin/mahallar/"
        initial={{ name: "", slug: "", summary: "", source: "", image: "", videos: "" }} />
    </>
  );
}
