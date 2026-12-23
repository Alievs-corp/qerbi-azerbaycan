import type { Article } from "@/lib/types";
import { ArticleCard } from "./ArticleCard";

/** Article list: the newest piece takes a double-width slot, as in the reference's lead tile. */
export function ArticleGrid({ articles }: { articles: Article[] }) {
  return (
    <div className="grid gap-x-3 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
      {articles.map((a, i) => (
        <div key={a.slug} data-reveal="fade" className={i === 0 ? "md:col-span-2" : ""}>
          <ArticleCard article={a} large={i === 0} />
        </div>
      ))}
    </div>
  );
}
