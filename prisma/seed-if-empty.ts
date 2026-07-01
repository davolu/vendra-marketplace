/**
 * Build-time conditional seeder (runs on Vercel during `next build`).
 *  - Seeds the full demo dataset ONLY when the users table is empty, so it
 *    never overwrites real data on later deploys.
 *  - Non-fatal: if the database is unreachable at build time it logs a warning
 *    and exits 0 so the build still succeeds (the app then uses its in-memory
 *    JSON fallback). On Vercel the Neon DB is reachable via DATABASE_URL.
 *
 * For a force re-seed use `npm run db:seed` (prisma/seed.ts).
 */
import { PrismaClient } from "@prisma/client";
import { seedAll } from "./seed-core";

const prisma = new PrismaClient();

async function main() {
  let userCount: number;
  try {
    userCount = await prisma.user.count();
  } catch (e) {
    console.warn(
      "[seed-if-empty] Database not reachable at build time — skipping seed (non-fatal):",
      e instanceof Error ? e.message : String(e)
    );
    return;
  }

  if (userCount > 0) {
    console.log(
      `[seed-if-empty] ${userCount} users already present — skipping seed to preserve existing data.`
    );
    return;
  }

  console.log("[seed-if-empty] Empty database detected — seeding Vendra demo data...");
  await seedAll(prisma);
  console.log("[seed-if-empty] Seed complete.");
}

main()
  .catch((e) => {
    console.warn("[seed-if-empty] Seed error (non-fatal):", e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
