import { getArticles, getPeople, getRegions } from "@/lib/content";
import { llmsText } from "@/lib/llms";

/** Built per request from the database. */
export const dynamic = "force-dynamic";

export async function GET() {
  const [articles, people, regions] = await Promise.all([getArticles(), getPeople(), getRegions()]);
  return new Response(llmsText({ articles, people, regions }), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
