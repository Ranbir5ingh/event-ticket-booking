import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { bearer, createTestApp, futureDate, pastDate, registerAndLogin, resetDb, sampleEvent } from "./helpers";
import { PrismaService } from "../src/prisma/prisma.service";

describe("Events (e2e)", () => {
  let app: INestApplication; let prisma: PrismaService; let admin: string; let user: string;
  beforeAll(async () => { ({ app, prisma } = await createTestApp()); });
  beforeEach(async () => { await resetDb(prisma); admin = (await registerAndLogin(app, "ADMIN")).token; user = (await registerAndLogin(app, "USER")).token; });
  afterAll(() => app.close());
  const http = () => request(app.getHttpServer());

  it("requires auth to list events (401)", async () => { expect((await http().get("/api/events")).status).toBe(401); });

  it("admin can create an event (201)", async () => {
    const res = await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "CODE-1" }));
    expect(res.status).toBe(201); expect(res.body.eventCode).toBe("CODE-1");
  });
  it("user cannot create an event (403)", async () => {
    expect((await http().post("/api/events").set(bearer(user)).send(sampleEvent())).status).toBe(403);
  });
  it("rejects duplicate event code (409)", async () => {
    await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "DUP" }));
    expect((await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "DUP" }))).status).toBe(409);
  });
  it("validates payload (400)", async () => {
    expect((await http().post("/api/events").set(bearer(admin)).send({ name: "x" })).status).toBe(400);
  });
  it("lists only upcoming events", async () => {
    await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "FUT", dateTime: futureDate(10) }));
    await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "PAST", dateTime: pastDate(10) }));
    const res = await http().get("/api/events").set(bearer(user));
    const codes = res.body.map((e: { eventCode: string }) => e.eventCode);
    expect(codes).toContain("FUT"); expect(codes).not.toContain("PAST");
  });
  it("searches by category and price range", async () => {
    await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "C1", name: "Jazz", category: "concert", ticketPrice: 500 }));
    await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "C2", name: "Conf", category: "conference", ticketPrice: 1500 }));
    const byCat = await http().get("/api/events/search?category=conference").set(bearer(user));
    expect(byCat.body).toHaveLength(1); expect(byCat.body[0].eventCode).toBe("C2");
    const byPrice = await http().get("/api/events/search?priceMin=1000&priceMax=2000").set(bearer(user));
    expect(byPrice.body).toHaveLength(1); expect(byPrice.body[0].eventCode).toBe("C2");
  });
  it("admin can update, add seats and delete", async () => {
    const created = await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "UPD", seatsAvailable: 10 }));
    const id = created.body.id;
    expect((await http().put(`/api/events/${id}`).set(bearer(admin)).send({ name: "Renamed" })).body.name).toBe("Renamed");
    expect((await http().post(`/api/events/${id}/add-seats`).set(bearer(admin)).send({ seats: 50 })).body.seatsAvailable).toBe(60);
    expect((await http().delete(`/api/events/${id}`).set(bearer(admin))).status).toBe(200);
  });
  it("forbids a user from deleting (403)", async () => {
    const created = await http().post("/api/events").set(bearer(admin)).send(sampleEvent({ eventCode: "NODEL" }));
    expect((await http().delete(`/api/events/${created.body.id}`).set(bearer(user))).status).toBe(403);
  });
});

describe("Public read-only preview (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  beforeAll(async () => { ({ app, prisma } = await createTestApp()); });
  afterAll(async () => { await resetDb(prisma); await app.close(); });
  beforeEach(async () => { await resetDb(prisma); });

  it("lists upcoming events without a token but never past ones", async () => {
    await prisma.event.create({ data: { ...sampleEvent({ eventCode: "PUB-1" }), dateTime: new Date(futureDate()) } });
    await prisma.event.create({ data: { ...sampleEvent({ eventCode: "PUB-OLD" }), dateTime: new Date(pastDate()) } });
    const res = await request(app.getHttpServer()).get("/api/public/events").expect(200);
    expect(res.body.map((e: { eventCode: string }) => e.eventCode)).toEqual(["PUB-1"]);
  });

  it("supports search and keeps the protected routes protected", async () => {
    await prisma.event.create({ data: { ...sampleEvent({ eventCode: "PUB-2", category: "sports" }), dateTime: new Date(futureDate()) } });
    const hit = await request(app.getHttpServer()).get("/api/public/events/search?category=sports").expect(200);
    expect(hit.body).toHaveLength(1);
    await request(app.getHttpServer()).get("/api/events").expect(401);
    await request(app.getHttpServer()).post("/api/events/anything/book").send({ tickets: 1 }).expect(401);
  });
});
