import type { Metadata } from "next";
import { createAd } from "@/app/actions/ads";
import { AdminForm } from "@/components/admin/AdminForm";
import { AD_FIELDS } from "@/components/admin/forms";

export const metadata: Metadata = { title: "Yeni reklam" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-4xl">Yeni reklam</h1>
      <AdminForm fields={AD_FIELDS} action={createAd} submitLabel="Reklamı əlavə et" cancelHref="/admin/reklamlar/" initial={{ source: "fayl", active: "on" }} />
    </>
  );
}
