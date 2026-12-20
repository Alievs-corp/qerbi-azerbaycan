import Link from "next/link";
import { withBase } from "@/lib/base";

type Props = { n: number; title: string; text?: string; href?: string; image?: string };

/** "01." style card used where items are an actual ordered set. */
export function NumberedCard({ n, title, text, href, image }: Props) {
  const body = (
    <>
      <span className="font-display text-3xl italic text-teal">{String(n).padStart(2, "0")}.</span>
      {image && (
        <div className="mt-4 aspect-[16/10] overflow-hidden bg-teal">
          <img src={withBase(image)} alt="" loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        </div>
      )}
      <h3 className="mt-4 font-display text-2xl leading-tight text-ink"><span className="draw-underline">{title}</span></h3>
      {text && <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/75">{text}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="group block border-t border-ink/25 pt-4 transition-colors hover:border-ink">{body}</Link>
  ) : (
    <div className="border-t border-ink/25 pt-4">{body}</div>
  );
}
