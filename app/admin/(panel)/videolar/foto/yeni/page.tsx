import type { Metadata } from "next";
import { createPhoto } from "@/app/actions/photos";
import { AdminForm } from "@/components/admin/AdminForm";
import { PHOTO_FIELDS } from "@/components/admin/forms";

export const metadata: Metadata = { title: "Yeni foto" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-4xl">Yeni foto</h1>
      <AdminForm fields={PHOTO_FIELDS} action={createPhoto} submitLabel="Fotonu əlavə et" cancelHref="/admin/videolar/"
        initial={{ image: "", title: "", place: "", description: "" }} />
    </>
  );
}
