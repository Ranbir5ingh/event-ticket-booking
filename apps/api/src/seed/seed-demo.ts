import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { buildDemoBookings, buildDemoEvents, DEMO_PASSWORD, DEMO_USERS } from "./demo-data";

export type SeedSummary = {
  usersCreated: number; eventsCreated: number; eventsRefreshed: number; bookingsCreated: number;
};

/**
 * Idempotent: safe to run on every boot. It only ever *adds* what is missing —
 * existing users, events and bookings (including anything a visitor created) are
 * left alone, apart from moving a seeded event that has already passed back into
 * the future so the board never goes empty.
 */
export async function seedDemoData(prisma: PrismaClient, now: Date = new Date()): Promise<SeedSummary> {
  const summary: SeedSummary = { usersCreated: 0, eventsCreated: 0, eventsRefreshed: 0, bookingsCreated: 0 };
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const userIds = new Map<string, string>();
  for (const u of DEMO_USERS) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) { userIds.set(u.email, existing.id); continue; }
    const created = await prisma.user.create({ data: { email: u.email, role: u.role, passwordHash } });
    userIds.set(u.email, created.id);
    summary.usersCreated++;
  }

  const eventIds = new Map<string, { id: string; price: number }>();
  for (const e of buildDemoEvents(now)) {
    const existing = await prisma.event.findUnique({ where: { eventCode: e.eventCode } });
    if (!existing) {
      const created = await prisma.event.create({
        data: { eventCode: e.eventCode, name: e.name, venue: e.venue, category: e.category, dateTime: e.dateTime, ticketPrice: e.ticketPrice, seatsAvailable: e.seats },
      });
      eventIds.set(e.eventCode, { id: created.id, price: created.ticketPrice });
      summary.eventsCreated++;
    } else {
      if (existing.dateTime.getTime() <= now.getTime()) {
        await prisma.event.update({ where: { id: existing.id }, data: { dateTime: e.dateTime } });
        summary.eventsRefreshed++;
      }
      eventIds.set(e.eventCode, { id: existing.id, price: existing.ticketPrice });
    }
  }

  for (const b of buildDemoBookings(now)) {
    const userId = userIds.get(b.email);
    const ev = eventIds.get(b.eventCode);
    if (!userId || !ev) continue;
    // One demo booking per user + event: if it exists in any state, leave it alone.
    const exists = await prisma.booking.findFirst({ where: { userId, eventId: ev.id } });
    if (exists) continue;
    await prisma.$transaction(async (tx) => {
      await tx.booking.create({
        data: { userId, eventId: ev.id, tickets: b.tickets, totalPrice: ev.price * b.tickets, status: b.status, bookedAt: b.bookedAt },
      });
      if (b.status === "CONFIRMED") {
        await tx.event.update({ where: { id: ev.id }, data: { seatsAvailable: { decrement: b.tickets } } });
      }
    });
    summary.bookingsCreated++;
  }
  return summary;
}
