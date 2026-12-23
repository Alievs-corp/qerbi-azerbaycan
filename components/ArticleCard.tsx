import Link from "next/link";
import { withBase } from "@/lib/base";
import type { Article } from "@/lib/types";

/** 2026-12-09 → 09.12.2026 */
export function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

type Props = { article: Article; onLight?: boolean; large?: boolean };

/** Photo, then a caption row (date left, "Oxu" right), then the title in capitals. */
export function ArticleCard({ article, onLight = false, large = false }: Props) {
  return (
    <Link href={`/meqaleler/${article.slug}/`} className={`group block ${onLight ? "text-ink" : "text-bone"}`}>
      <div className={`overflow-hidden rounded-md ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        {article.image ? (
          <img src={withBase(article.image)} alt="" loading="lazy"
            className="graded h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        ) : (
          <div aria-hidden="true" className={`flex h-full w-full items-end p-5 ${onLight ? "bg-ink/10" : "bg-smoke"}`}>
            <span className="text-7xl font-medium uppercase leading-none opacity-30">{article.title.charAt(0)}</span>
          </div>
        )}
      </div>
      <p className="caps mt-3 flex justify-between gap-4 border-t border-current/20 pt-3 opacity-70">
        <time dateTime={article.date}>{formatDate(article.date)}</time>
        <span aria-hidden="true">Oxu →</span>
      </p>
      <h3 className={`mt-2 font-display leading-[1.18] ${large ? "text-3xl md:text-4xl" : "text-xl md:text-[1.4rem]"}`}>
        <span className="draw-underline">{article.title}</span>
      </h3>
    </Link>
  );
}
