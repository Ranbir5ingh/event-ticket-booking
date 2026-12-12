import request from "supertest";
import { INestApplication } from "@nestjs/common";
import { PrismaService } from "../src/prisma/prisma.service";
import { seedDemoData } from "../src/seed/seed-demo";
import { buildDemoEvents } from "../src/seed/demo-data";
import { createTestApp, resetDb } from "./helpers";

describe("Demo seed (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => { ({ app, prisma } = await createTestApp()); });
  afterAll(async () => { await resetDb(prisma); await app.close(); });
  beforeEach(async () => { await resetDb(prisma); });

  it("populates the public events list and the demo user's bookings", async () => {
    await seedDemoData(prisma);
    const expected = buildDemoEvents(new Date()).length;
    const preview = await request(app.getHttpServer()).get("/api/public/events").expect(200);
    expect(preview.body.length).toBe(expected);
    await request(app.getHttpServer()).get("/api/events").expect(401); // assessment contract unchanged

    const login = await request(app.getHttpServer()).post("/api/auth/login").send({ email: "user@eventhub.dev", password: "Password123" }).expect(200);
    const mine = await request(app.getHttpServer()).get("/api/bookings/me").set("Authorization", "Bearer " + login.body.token).expect(200);
    expect(mine.body.length).toBeGreaterThanOrEqual(4);
    await request(app.getHttpServer()).post("/api/auth/login").send({ email: "admin@eventhub.dev", password: "Password123" }).expect(200);
  });

  it("is idempotent: a second run adds nothing and keeps seat counts", async () => {
    const first = await seedDemoData(prisma);
    expect(first.eventsCreated).toBeGreaterThan(0);
    const seatsBefore = (await prisma.event.findMany({ orderBy: { eventCode: "asc" } })).map((e) => e.seatsAvailable);
    const second = await seedDemoData(prisma);
    expect(second).toEqual({ usersCreated: 0, eventsCreated: 0, eventsRefreshed: 0, bookingsCreated: 0 });
    const seatsAfter = (await prisma.event.findMany({ orderBy: { eventCode: "asc" } })).map((e) => e.seatsAvailable);
    expect(seatsAfter).toEqual(seatsBefore);
    expect(await prisma.booking.count()).toBe(first.bookingsCreated);
  });

  it("moves a seeded event that has already passed back into the future", async () => {
    await seedDemoData(prisma);
    await prisma.event.update({ where: { eventCode: "JAZZ-01" }, data: { dateTime: new Date(Date.now() - 86_400_000) } });
    const again = await seedDemoData(prisma);
    expect(again.eventsRefreshed).toBe(1);
    const ev = await prisma.event.findUniqueOrThrow({ where: { eventCode: "JAZZ-01" } });
    expect(ev.dateTime.getTime()).toBeGreaterThan(Date.now());
  });

  it("leaves seat counts consistent with confirmed demo bookings", async () => {
    await seedDemoData(prisma);
    const hoop = await prisma.event.findUniqueOrThrow({ where: { eventCode: "HOOP-08" } });
    expect(hoop.seatsAvailable).toBe(0);
  });
});
