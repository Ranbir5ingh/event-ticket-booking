import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { bearer, createTestApp, pastDate, registerAndLogin, resetDb, sampleEvent } from "./helpers";
import { PrismaService } from "../src/prisma/prisma.service";

describe("Bookings (e2e)", () => {
  let app: INestApplication; let prisma: PrismaService; let admin: string; let user: string; let other: string;
  beforeAll(async () => { ({ app, prisma } = await createTestApp()); });
  beforeEach(async () => { await resetDb(prisma); admin = (await registerAndLogin(app, "ADMIN")).token; user = (await registerAndLogin(app, "USER")).token; other = (await registerAndLogin(app, "USER")).token; });
  afterAll(() => app.close());
  const http = () => request(app.getHttpServer());
  const makeEvent = (o = {}) => http().post("/api/events").set(bearer(admin)).send(sampleEvent(o));

  it("books tickets and decrements seats", async () => {
    const ev = await makeEvent({ eventCode: "BK1", seatsAvailable: 10, ticketPrice: 100 });
    const res = await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 3 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ tickets: 3, totalPrice: 300, status: "CONFIRMED" });
    const list = await http().get("/api/events").set(bearer(user));
    expect(list.body.find((e: { id: string }) => e.id === ev.body.id).seatsAvailable).toBe(7);
  });
  it("rejects over-booking and leaves seats unchanged (400)", async () => {
    const ev = await makeEvent({ eventCode: "BK2", seatsAvailable: 2 });
    expect((await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 5 })).status).toBe(400);
    const list = await http().get("/api/events").set(bearer(user));
    expect(list.body.find((e: { id: string }) => e.id === ev.body.id).seatsAvailable).toBe(2);
  });
  it("rejects booking a past event (400)", async () => {
    const ev = await makeEvent({ eventCode: "BK3", dateTime: pastDate(5) });
    expect((await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 1 })).status).toBe(400);
  });
  it("lists only the user's own bookings", async () => {
    const ev = await makeEvent({ eventCode: "BK4", seatsAvailable: 10 });
    await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 1 });
    expect((await http().get("/api/bookings/me").set(bearer(user))).body).toHaveLength(1);
    expect((await http().get("/api/bookings/me").set(bearer(other))).body).toHaveLength(0);
  });
  it("embeds a summary of the event in each listed booking", async () => {
    const ev = await makeEvent({ eventCode: "BK4B", name: "Embedded Show", venue: "Hall 9", seatsAvailable: 10 });
    await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 2 });
    const [booking] = (await http().get("/api/bookings/me").set(bearer(user))).body;
    expect(booking.event).toMatchObject({ id: ev.body.id, name: "Embedded Show", venue: "Hall 9" });
    expect(booking.event.dateTime).toBeDefined();
  });
  it("cancels a booking and returns seats", async () => {
    const ev = await makeEvent({ eventCode: "BK5", seatsAvailable: 10 });
    const b = await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 4 });
    const c = await http().post(`/api/bookings/${b.body.id}/cancel`).set(bearer(user));
    expect(c.status).toBe(201); expect(c.body.status).toBe("CANCELLED");
    const list = await http().get("/api/events").set(bearer(user));
    expect(list.body.find((e: { id: string }) => e.id === ev.body.id).seatsAvailable).toBe(10);
  });
  it("forbids cancelling someone else's booking (403)", async () => {
    const ev = await makeEvent({ eventCode: "BK6", seatsAvailable: 10 });
    const b = await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 1 });
    expect((await http().post(`/api/bookings/${b.body.id}/cancel`).set(bearer(other))).status).toBe(403);
  });
  it("cannot cancel the same booking twice (400)", async () => {
    const ev = await makeEvent({ eventCode: "BK7", seatsAvailable: 10 });
    const b = await http().post(`/api/events/${ev.body.id}/book`).set(bearer(user)).send({ tickets: 1 });
    await http().post(`/api/bookings/${b.body.id}/cancel`).set(bearer(user));
    expect((await http().post(`/api/bookings/${b.body.id}/cancel`).set(bearer(user))).status).toBe(400);
  });
});
