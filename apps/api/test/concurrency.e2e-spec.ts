import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { bearer, createTestApp, registerAndLogin, resetDb, sampleEvent } from "./helpers";
import { PrismaService } from "../src/prisma/prisma.service";

/**
 * Overselling guard: many users race for the last few seats. Seats are decremented with a
 * guarded conditional update inside a transaction, so exactly `seats` tickets may be sold.
 */
describe("Concurrent bookings (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  beforeAll(async () => { ({ app, prisma } = await createTestApp()); });
  beforeEach(async () => { await resetDb(prisma); });
  afterAll(() => app.close());

  const http = () => request(app.getHttpServer());

  it("never oversells: 12 simultaneous single-ticket bookings for 5 seats", async () => {
    const admin = (await registerAndLogin(app, "ADMIN")).token;
    const created = await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "RACE1", seatsAvailable: 5, ticketPrice: 100 }));
    const users = await Promise.all(Array.from({ length: 12 }, () => registerAndLogin(app, "USER")));

    const results = await Promise.all(
      users.map((u) => http().post(`/api/events/${created.body.id}/book`).set(bearer(u.token)).send({ tickets: 1 })),
    );

    const ok = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 400);
    expect(ok).toHaveLength(5);
    expect(rejected).toHaveLength(7);
    // Anything other than a clean success/validation rejection would be a server fault.
    expect(results.filter((r) => r.status >= 500)).toHaveLength(0);

    const event = await prisma.event.findUniqueOrThrow({ where: { id: created.body.id } });
    expect(event.seatsAvailable).toBe(0);
    const confirmed = await prisma.booking.findMany({ where: { eventId: created.body.id, status: "CONFIRMED" } });
    expect(confirmed).toHaveLength(5);
    expect(confirmed.reduce((sum, b) => sum + b.tickets, 0)).toBe(5);
  });

  it("never oversells with mixed ticket counts racing for the same seats", async () => {
    const admin = (await registerAndLogin(app, "ADMIN")).token;
    const created = await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "RACE2", seatsAvailable: 6 }));
    const users = await Promise.all(Array.from({ length: 6 }, () => registerAndLogin(app, "USER")));

    const results = await Promise.all(
      users.map((u, i) => http().post(`/api/events/${created.body.id}/book`).set(bearer(u.token)).send({ tickets: (i % 3) + 1 })),
    );

    expect(results.filter((r) => r.status >= 500)).toHaveLength(0);
    const event = await prisma.event.findUniqueOrThrow({ where: { id: created.body.id } });
    const sold = (await prisma.booking.findMany({ where: { eventId: created.body.id, status: "CONFIRMED" } })).reduce((s, b) => s + b.tickets, 0);
    expect(event.seatsAvailable).toBeGreaterThanOrEqual(0);
    expect(sold + event.seatsAvailable).toBe(6);
  });
});
