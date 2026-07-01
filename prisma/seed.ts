// Force (re)seed: `npm run db:seed`.
import { PrismaClient } from "@prisma/client";
import { seedAll, SEED_COUNTS } from "./seed-core";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Vendra marketplace database...");
  await seedAll(prisma);
  console.log(
    `  ✓ ${SEED_COUNTS.users} users, ${SEED_COUNTS.sellers} sellers, ${SEED_COUNTS.categories} categories, ${SEED_COUNTS.products} products, ${SEED_COUNTS.reviews} reviews, ${SEED_COUNTS.orders} orders`
  );
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
