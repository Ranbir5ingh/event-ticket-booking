import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ForbiddenError, NotFoundError, ValidationError } from "../common/domain/errors";
import { assertBookingCancellable, assertEventIsBookable, calculateTotalPrice, validateTicketCount } from "../common/domain/booking.rules";
import { SerialQueue } from "../common/serial-queue";

@Injectable()
export class BookingsService {
  /** Serialises seat-changing writes so SQLite's single writer never times out under load. */
  private readonly writes = new SerialQueue();

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Books tickets atomically: the seat count is decremented with a guarded
   * conditional update inside a transaction, so concurrent requests can never
   * oversell an event (the update only succeeds while enough seats remain).
   */
  book(userId: string, eventId: string, tickets: number) {
    return this.writes.run(async () => {
      const event = await this.prisma.event.findUnique({ where: { id: eventId } });
      if (!event) throw new NotFoundError("Event not found");
      assertEventIsBookable(event.dateTime);
      validateTicketCount(tickets, event.seatsAvailable);
      const totalPrice = calculateTotalPrice(event.ticketPrice, tickets);

      return this.prisma.$transaction(async (tx) => {
        const updated = await tx.event.updateMany({
          where: { id: eventId, seatsAvailable: { gte: tickets } },
          data: { seatsAvailable: { decrement: tickets } },
        });
        if (updated.count === 0) {
          throw new ValidationError("Not enough seats are available");
        }
        return tx.booking.create({ data: { userId, eventId, tickets, totalPrice, status: "CONFIRMED" } });
      });
    });
  }

  /** The caller's bookings, newest first, each with a summary of its event. */
  listMine(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { bookedAt: "desc" },
      include: { event: true },
    });
  }

  cancel(userId: string, bookingId: string) {
    return this.writes.run(async () => {
      const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
      if (!booking) throw new NotFoundError("Booking not found");
      if (booking.userId !== userId) throw new ForbiddenError("You can only cancel your own bookings");
      const event = await this.prisma.event.findUnique({ where: { id: booking.eventId } });
      if (!event) throw new NotFoundError("Event not found");
      assertBookingCancellable(booking.status, event.dateTime);

      return this.prisma.$transaction(async (tx) => {
        await tx.event.update({ where: { id: booking.eventId }, data: { seatsAvailable: { increment: booking.tickets } } });
        return tx.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });
      });
    });
  }
}
