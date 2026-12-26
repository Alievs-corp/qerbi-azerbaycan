import type { Metadata } from "next";
import { createVideo } from "@/app/actions/videos";
import { AdminForm } from "@/components/admin/AdminForm";
import { VIDEO_FIELDS } from "@/components/admin/forms";
import { DEFAULT_VIDEO_PAGES } from "@/lib/video-pages";

export const metadata: Metadata = { title: "Yeni video" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-4xl">Yeni video</h1>
      <AdminForm fields={VIDEO_FIELDS} action={createVideo} submitLabel="Videonu əlavə et" cancelHref="/admin/videolar/"
        initial={{ source: "fayl", pages: DEFAULT_VIDEO_PAGES.join(" "), title: "", place: "", description: "" }} />
    </>
  );
}
