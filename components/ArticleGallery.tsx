import { withBase } from "@/lib/base";
import { FramedPhoto } from "./FramedPhoto";

/** The article's extra photos, under its text. Each opens in full in a new tab. */
export function ArticleGallery({ images, title }: { images: string[]; title: string }) {
  if (!images.length) return null;
  return (
    <ul aria-label="Məqalənin şəkilləri" className={`mt-12 grid gap-5 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {images.map((src, i) => (
        <li key={src} data-reveal="rise">
          <a href={withBase(src)} target="_blank" rel="noopener" aria-label={`${title}: şəkil ${i + 1} (yeni pəncərədə açılır)`}
            className="photo-in group relative block aspect-[3/2] overflow-hidden rounded-md">
            <FramedPhoto src={src} />
          </a>
        </li>
      ))}
    </ul>
  );
}
