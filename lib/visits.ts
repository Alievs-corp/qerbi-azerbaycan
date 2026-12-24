import "server-only";
import { prisma } from "@/lib/db";

/** Today's date in Baku as YYYY-MM-DD. */
export const bakuDay = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Baku", year: "numeric", month: "2-digit", day: "2-digit" });

/** Crawlers name themselves; Cubot is a phone maker. */
export const isCrawler = (agent: string | null) => !agent || /(?<!cu)bot|crawl|spider|slurp|headless|lighthouse/i.test(agent);

export async function addVisitor(day: string): Promise<void> {
  await prisma.$executeRaw`INSERT INTO "VisitDay" ("day", "visitors") VALUES (${day}::date, 1) ON CONFLICT ("day") DO UPDATE SET "visitors" = "VisitDay"."visitors" + 1`;
}

/** Daily visitors added up: today, the last 30 days with today, and since counting began. */
export async function visitorCounts() {
  const today = new Date(bakuDay());
  const since = new Date(today);
  since.setUTCDate(since.getUTCDate() - 29);
  const sum = async (where: { day?: Date | { gte: Date } }) =>
    (await prisma.visitDay.aggregate({ where, _sum: { visitors: true } }))._sum.visitors ?? 0;
  const [now, month, total] = await Promise.all([sum({ day: today }), sum({ day: { gte: since } }), sum({})]);
  return { today: now, month, total };
}
