import { ValidationError } from "./errors";

/** Pure business rules for bookings. No I/O, so they unit-test in isolation. */

/** Tickets must be a whole number of at least 1 and must not exceed availability. */
export function validateTicketCount(tickets: number, seatsAvailable: number): void {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new ValidationError("Number of tickets must be a whole number of at least 1");
  }
  if (tickets > seatsAvailable) {
    throw new ValidationError(`Only ${seatsAvailable} seat(s) available, but ${tickets} requested`);
  }
}

/** An event has started once its start time is now or in the past. */
export function hasEventStarted(eventDateTime: Date, now: Date = new Date()): boolean {
  return eventDateTime.getTime() <= now.getTime();
}

/** A booking can only be made for an event that has not started yet. */
export function assertEventIsBookable(eventDateTime: Date, now: Date = new Date()): void {
  if (hasEventStarted(eventDateTime, now)) {
    throw new ValidationError("Cannot book an event that has already started");
  }
}

/** A booking is cancellable only if still confirmed and the event has not started. */
export function assertBookingCancellable(status: string, eventDateTime: Date, now: Date = new Date()): void {
  if (status === "CANCELLED") {
    throw new ValidationError("Booking has already been cancelled");
  }
  if (hasEventStarted(eventDateTime, now)) {
    throw new ValidationError("Cannot cancel a booking after the event has already started");
  }
}

/** Total price = ticket price at booking time x number of tickets, rounded to cents. */
export function calculateTotalPrice(ticketPrice: number, tickets: number): number {
  return Math.round(ticketPrice * tickets * 100) / 100;
}
