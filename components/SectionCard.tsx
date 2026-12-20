import Link from "next/link";
import { withBase } from "@/lib/base";
import type { Tone } from "@/lib/tones";

type Props = { title: string; text?: string; href: string; image?: string; tone: Tone };

/** A portal section: photo with a band of the section's colour, title and one line about it. */
export function SectionCard({ title, text, href, image, tone }: Props) {
  return (
    <Link href={href} data-tone={tone} className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-teal">
        {image && (
          <img src={withBase(image)} alt="" loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        )}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-[var(--acc)] transition-all duration-500 group-hover:h-3" />
      </div>
      <h3 className="mt-4 text-xl leading-tight text-ink md:text-2xl"><span className="draw-underline">{title}</span></h3>
      {text && <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink/70">{text}</p>}
    </Link>
  );
}
