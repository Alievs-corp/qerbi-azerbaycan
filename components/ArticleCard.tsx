import Link from "next/link";
import { withBase } from "@/lib/base";
import type { Article } from "@/lib/types";

/** 2026-12-09 → 09.12.2026 */
export function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

type Props = { article: Article; tone?: "dark" | "paper"; large?: boolean };

export function ArticleCard({ article, tone = "paper", large = false }: Props) {
  const text = tone === "dark" ? "text-paper" : "text-ink";
  const meta = tone === "dark" ? "text-paper/60" : "text-ink/60";
  return (
    <Link href={`/meqaleler/${article.slug}/`} className={`group block ${text}`}>
      <div className={`overflow-hidden rounded-2xl ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        {article.image ? (
          <img src={withBase(article.image)} alt="" loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        ) : (
          <div aria-hidden="true" className="flex h-full w-full items-end bg-teal p-5">
            <span className="font-display text-6xl leading-none text-chamomile/40">{article.title.charAt(0)}</span>
          </div>
        )}
      </div>
      <p className={`mt-4 text-sm ${meta}`}>
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </p>
      <h3 className={`mt-1 font-display leading-snug ${large ? "text-3xl md:text-4xl" : "text-xl md:text-2xl"}`}>
        <span className="draw-underline">{article.title}</span>
      </h3>
    </Link>
  );
}
