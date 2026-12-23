/** First start of a new server: loads content/ into an empty database. Never touches a database that has content. */
import { prisma } from "../lib/db";
import { seed } from "../prisma/seed";

async function main() {
  if ((await prisma.article.count()) === 0 && (await prisma.region.count()) === 0) console.log("seeded", await seed(prisma));
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
