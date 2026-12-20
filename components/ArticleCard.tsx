import Link from "next/link";
import { withBase } from "@/lib/base";
import type { Article } from "@/lib/types";

/** 2026-12-09 → 09.12.2026 */
export function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

type Props = { article: Article; onCream?: boolean; large?: boolean };

export function ArticleCard({ article, onCream = false, large = false }: Props) {
  return (
    <Link href={`/meqaleler/${article.slug}/`} className={`group block ${onCream ? "text-ink" : "text-cream"}`}>
      <div className={`overflow-hidden rounded-2xl ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        {article.image ? (
          <img src={withBase(article.image)} alt="" loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        ) : (
          <div aria-hidden="true" className="flex h-full w-full items-end bg-wine-soft p-5">
            <span className="font-display text-7xl leading-none text-gold/50">{article.title.charAt(0)}</span>
          </div>
        )}
      </div>
      <p className={`caps mt-4 text-[0.7rem] ${onCream ? "text-wine-soft" : "text-gold"}`}>
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </p>
      <h3 className={`mt-1.5 font-display leading-[1.1] ${large ? "text-4xl md:text-5xl" : "text-[1.75rem] md:text-3xl"}`}>
        <span className="draw-underline">{article.title}</span>
      </h3>
    </Link>
  );
}
