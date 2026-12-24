import Link from "next/link";
import { FramedPhoto } from "./FramedPhoto";

type Props = { title: string; href: string; image?: string; index?: number };

/** A portal section: the whole photo with a caption row of small capitals underneath, the arrow on the right. */
export function SectionCard({ title, href, image, index }: Props) {
  return (
    <Link href={href} className="group block">
      <div className="photo-in relative aspect-[3/2] overflow-hidden rounded-md">
        {image && (
          <FramedPhoto src={image} sizes="(min-width: 640px) 16rem, 60vw" />
        )}
      </div>
      <div className="caps mt-3 flex items-start justify-between gap-4 border-t border-current/20 pt-3">
        <span className="card-title">{index !== undefined && <span aria-hidden="true" className="mr-3 opacity-50">{String(index).padStart(2, "0")}</span>}{title}</span>
        <span aria-hidden="true" className="tracking-normal transition-transform duration-300 group-hover:translate-x-1">→</span>
      </div>
    </Link>
  );
}
