import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { ConflictError, NotFoundError } from "../common/domain/errors";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { SearchEventsDto } from "./dto/search-events.dto";

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEventDto) {
    const clash = await this.prisma.event.findUnique({ where: { eventCode: dto.eventCode } });
    if (clash) throw new ConflictError(`An event with code "${dto.eventCode}" already exists`);
    return this.prisma.event.create({ data: { ...dto, dateTime: new Date(dto.dateTime) } });
  }

  listUpcoming() {
    return this.prisma.event.findMany({ where: { dateTime: { gt: new Date() } }, orderBy: { dateTime: "asc" } });
  }

  search(dto: SearchEventsDto) {
    const where: Prisma.EventWhereInput = { dateTime: { gt: new Date() } };
    if (dto.name) where.name = { contains: dto.name };
    if (dto.venue) where.venue = { contains: dto.venue };
    if (dto.category) where.category = dto.category.toLowerCase();
    if (dto.dateFrom || dto.dateTo) {
      where.dateTime = { gt: new Date(), ...(dto.dateFrom ? { gte: new Date(dto.dateFrom) } : {}), ...(dto.dateTo ? { lte: new Date(dto.dateTo) } : {}) };
    }
    if (dto.priceMin || dto.priceMax) {
      where.ticketPrice = { ...(dto.priceMin ? { gte: Number(dto.priceMin) } : {}), ...(dto.priceMax ? { lte: Number(dto.priceMax) } : {}) };
    }
    return this.prisma.event.findMany({ where, orderBy: { dateTime: "asc" } });
  }

  async getById(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError("Event not found");
    return event;
  }

  async update(id: string, dto: UpdateEventDto) {
    const existing = await this.getById(id);
    if (dto.eventCode && dto.eventCode !== existing.eventCode) {
      const clash = await this.prisma.event.findUnique({ where: { eventCode: dto.eventCode } });
      if (clash && clash.id !== id) throw new ConflictError(`An event with code "${dto.eventCode}" already exists`);
    }
    const data: Prisma.EventUpdateInput = { ...dto, ...(dto.dateTime ? { dateTime: new Date(dto.dateTime) } : {}) };
    return this.prisma.event.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.getById(id);
    await this.prisma.event.delete({ where: { id } });
  }

  async addSeats(id: string, seats: number) {
    await this.getById(id);
    return this.prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
  }
}
