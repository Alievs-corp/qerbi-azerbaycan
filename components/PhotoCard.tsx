import { withBase } from "@/lib/base";
import type { Photo } from "@/lib/types";
import { FramedPhoto } from "./FramedPhoto";

/** An archive photo with its caption; opens in full in a new tab. */
export function PhotoCard({ photo }: { photo: Photo }) {
  return (
    <article className="text-bone">
      <a href={withBase(photo.image)} target="_blank" rel="noopener" aria-label={`${photo.title}: fotonu böyüt (yeni pəncərədə açılır)`}
        className="photo-in group relative block aspect-[3/2] overflow-hidden rounded-md">
        <FramedPhoto src={photo.image} />
      </a>
      <h3 className="mt-3 break-words font-display text-xl leading-[1.18] md:text-[1.4rem]">{photo.title}</h3>
      {photo.place && <p className="caps mt-2 opacity-70">{photo.place}</p>}
      {photo.description && <p className="mt-2 whitespace-pre-line text-[0.95rem] text-bone/70">{photo.description}</p>}
    </article>
  );
}
