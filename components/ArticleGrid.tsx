import type { Article } from "@/lib/types";
import { ArticleCard } from "./ArticleCard";

/** Article list, newest first; every card is the same size. */
export function ArticleGrid({ articles }: { articles: Article[] }) {
  return (
    <div className="grid gap-x-3 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {articles.map((a) => (
        <div key={a.slug} data-reveal="fade">
          <ArticleCard article={a} />
        </div>
      ))}
    </div>
  );
}
