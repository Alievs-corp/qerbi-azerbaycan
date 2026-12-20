import Link from "next/link";
import { withBase } from "@/lib/base";

type Props = { title: string; href: string; image?: string };

/** A portal section: a framed photo with its name in spaced capitals and an arrow underneath. */
export function SectionCard({ title, href, image }: Props) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-2xl border border-cream/20 bg-wine-deep transition-colors hover:border-gold/60">
      <div className="aspect-[4/3] overflow-hidden">
        {image && (
          <img src={withBase(image)} alt="" loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        )}
      </div>
      <div className="caps flex items-center justify-between gap-4 border-t border-cream/15 px-6 py-5">
        <span>{title}</span>
        <span aria-hidden="true" className="text-xl tracking-normal transition-transform duration-300 group-hover:translate-x-1.5">→</span>
      </div>
    </Link>
  );
}
