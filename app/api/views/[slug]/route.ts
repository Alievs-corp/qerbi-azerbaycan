import { readSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

const HOUR = 60 * 60 * 1000;

/**
 * Counts one opening of an article and returns the total. The admin's own visits are not counted. The limit per address is
 * loose, because many phones can share one; it only stops a script from inflating the number.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const count = !(await readSession()) && rateLimit(`views:${await clientIp()}`, 60, HOUR);
  // Raw SQL, because Prisma would also move updatedAt, which means "last edited".
  const rows = count
    ? await prisma.$queryRaw<{ views: number }[]>`UPDATE "Article" SET "views" = "views" + 1 WHERE "slug" = ${slug} AND "published" RETURNING "views"`
    : await prisma.article.findMany({ where: { slug, published: true }, select: { views: true } });
  if (!rows.length) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ views: rows[0].views });
}
