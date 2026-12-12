/**
 * Demo data for local development and the README screenshots.
 *   npm run seed            (uses DATABASE_URL from .env)
 * Demo accounts (password for both: Password123):  admin@eventhub.dev  /  user@eventhub.dev
 */
import { Event, PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const inDays = (d: number, hour = 19) => {
  const t = new Date(Date.now() + d * 86_400_000);
  t.setHours(hour, 0, 0, 0);
  return t;
};

async function main() {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password123", 10);
  await prisma.user.create({ data: { email: "admin@eventhub.dev", passwordHash, role: "ADMIN" } });
  const user = await prisma.user.create({ data: { email: "user@eventhub.dev", passwordHash, role: "USER" } });

  const events = [
    { eventCode: "COLD-26", name: "Coldplay: Music of the Spheres", venue: "DY Patil Stadium, Mumbai", category: "concert", dateTime: inDays(21), ticketPrice: 4500, seatsAvailable: 240 },
    { eventCode: "JAZZ-01", name: "Blue Note Jazz Night", venue: "Piano Man, Delhi", category: "concert", dateTime: inDays(6, 20), ticketPrice: 800, seatsAvailable: 9 },
    { eventCode: "DEVC-26", name: "DevCon India 2027", venue: "Bangalore International Centre", category: "conference", dateTime: inDays(40, 9), ticketPrice: 2500, seatsAvailable: 180 },
    { eventCode: "TDD-WS", name: "TDD & Clean Code Workshop", venue: "Incubyte HQ, Ahmedabad", category: "conference", dateTime: inDays(12, 10), ticketPrice: 1200, seatsAvailable: 35 },
    { eventCode: "IPL-FIN", name: "T20 League Final", venue: "Narendra Modi Stadium", category: "sports", dateTime: inDays(30, 19), ticketPrice: 3000, seatsAvailable: 500 },
    { eventCode: "HOOP-3", name: "Streetball Showdown", venue: "Sector 17 Courts, Chandigarh", category: "sports", dateTime: inDays(9, 17), ticketPrice: 300, seatsAvailable: 0 },
    { eventCode: "HAML-01", name: "Hamlet — a modern retelling", venue: "Prithvi Theatre, Mumbai", category: "theatre", dateTime: inDays(15, 19), ticketPrice: 600, seatsAvailable: 60 },
    { eventCode: "IMPR-07", name: "Improv Comedy Late Show", venue: "The Habitat, Delhi", category: "theatre", dateTime: inDays(4, 21), ticketPrice: 450, seatsAvailable: 7 },
  ];
  const created: Event[] = [];
  for (const e of events) created.push(await prisma.event.create({ data: e }));

  // Two bookings for the demo user (seats adjusted to stay consistent).
  const book = async (code: string, tickets: number, status: "CONFIRMED" | "CANCELLED") => {
    const ev = created.find((e) => e.eventCode === code)!;
    await prisma.booking.create({ data: { userId: user.id, eventId: ev.id, tickets, totalPrice: ev.ticketPrice * tickets, status } });
    if (status === "CONFIRMED") await prisma.event.update({ where: { id: ev.id }, data: { seatsAvailable: { decrement: tickets } } });
  };
  await book("COLD-26", 2, "CONFIRMED");
  await book("HAML-01", 3, "CONFIRMED");
  await book("DEVC-26", 1, "CANCELLED");
  console.log("Seeded", events.length, "events, 2 users, 3 bookings");
}

main().finally(() => prisma.$disconnect());
