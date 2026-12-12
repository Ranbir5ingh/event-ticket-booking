import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { DomainExceptionFilter } from "../src/common/filters/domain-exception.filter";

export async function createTestApp(): Promise<{ app: INestApplication; prisma: PrismaService }> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new DomainExceptionFilter());
  await app.init();
  const prisma = app.get(PrismaService);
  return { app, prisma };
}

export async function resetDb(prisma: PrismaService): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

let counter = 0;
export async function registerAndLogin(app: INestApplication, role: "USER" | "ADMIN" = "USER") {
  const email = `${role.toLowerCase()}-${Date.now()}-${counter++}@example.com`;
  const res = await request(app.getHttpServer()).post("/api/auth/register").send({ email, password: "password123", role });
  return { token: res.body.token as string, userId: res.body.user.id as string, email };
}

export const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
export const futureDate = (h = 48) => new Date(Date.now() + h * 3600_000).toISOString();
export const pastDate = (h = 24) => new Date(Date.now() - h * 3600_000).toISOString();
export const sampleEvent = (o: Record<string, unknown> = {}) => ({
  eventCode: `EVT-${Date.now()}-${counter++}`, name: "Coldplay Live", venue: "Wankhede Stadium",
  category: "concert", dateTime: futureDate(48), ticketPrice: 2500, seatsAvailable: 100, ...o,
});
