import { PrismaClient } from "@prisma/client";
import { seedDemoData } from "./seed-demo";

/** CLI entry: `npm run seed` (ts-node) or `node dist/seed/run.js` (production image). */
async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    const s = await seedDemoData(prisma);
    console.log(
      `Seed ok — users +${s.usersCreated}, events +${s.eventsCreated} (refreshed ${s.eventsRefreshed}), bookings +${s.bookingsCreated}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Seed failed", err);
  process.exit(1);
});
