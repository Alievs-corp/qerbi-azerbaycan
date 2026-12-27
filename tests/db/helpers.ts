import { prisma } from "@/lib/db";

export async function resetDb() {
  await prisma.$executeRawUnsafe('TRUNCATE "Settlement", "Region", "Person", "Article", "Submission", "Contact", "Video", "Ad", "Photo", "VisitDay" RESTART IDENTITY CASCADE');
}
