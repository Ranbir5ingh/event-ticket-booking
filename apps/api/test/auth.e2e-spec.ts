import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { createTestApp, resetDb } from "./helpers";
import { PrismaService } from "../src/prisma/prisma.service";

describe("Auth (e2e)", () => {
  let app: INestApplication; let prisma: PrismaService;
  beforeAll(async () => { ({ app, prisma } = await createTestApp()); });
  beforeEach(() => resetDb(prisma));
  afterAll(() => app.close());

  it("registers a user and returns a token", async () => {
    const res = await request(app.getHttpServer()).post("/api/auth/register").send({ email: "a@example.com", password: "password123" });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ email: "a@example.com", role: "USER" });
    expect(res.body.user.passwordHash).toBeUndefined();
  });
  it("rejects duplicate email (409)", async () => {
    await request(app.getHttpServer()).post("/api/auth/register").send({ email: "b@example.com", password: "password123" });
    const res = await request(app.getHttpServer()).post("/api/auth/register").send({ email: "b@example.com", password: "password123" });
    expect(res.status).toBe(409);
  });
  it("rejects weak password (400)", async () => {
    const res = await request(app.getHttpServer()).post("/api/auth/register").send({ email: "c@example.com", password: "123" });
    expect(res.status).toBe(400);
  });
  it("logs in with valid credentials", async () => {
    await request(app.getHttpServer()).post("/api/auth/register").send({ email: "d@example.com", password: "password123" });
    const res = await request(app.getHttpServer()).post("/api/auth/login").send({ email: "d@example.com", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });
  it("rejects wrong password (404 generic)", async () => {
    await request(app.getHttpServer()).post("/api/auth/register").send({ email: "e@example.com", password: "password123" });
    const res = await request(app.getHttpServer()).post("/api/auth/login").send({ email: "e@example.com", password: "nope" });
    expect([401, 404]).toContain(res.status);
  });
});
