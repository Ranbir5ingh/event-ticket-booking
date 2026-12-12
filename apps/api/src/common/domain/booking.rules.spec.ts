import {
  assertBookingCancellable,
  assertEventIsBookable,
  calculateTotalPrice,
  hasEventStarted,
  validateTicketCount,
} from "./booking.rules";
import { ValidationError } from "./errors";

const inOneHour = () => new Date(Date.now() + 3600_000);
const oneHourAgo = () => new Date(Date.now() - 3600_000);

describe("validateTicketCount", () => {
  it("accepts a whole number within availability", () => {
    expect(() => validateTicketCount(2, 10)).not.toThrow();
  });
  it("rejects zero, negative or fractional tickets", () => {
    expect(() => validateTicketCount(0, 10)).toThrow(ValidationError);
    expect(() => validateTicketCount(-1, 10)).toThrow(ValidationError);
    expect(() => validateTicketCount(1.5, 10)).toThrow(ValidationError);
  });
  it("rejects a request that exceeds available seats", () => {
    expect(() => validateTicketCount(11, 10)).toThrow(/Only 10 seat/);
  });
});

describe("hasEventStarted / assertEventIsBookable", () => {
  it("treats future events as bookable", () => {
    expect(hasEventStarted(inOneHour())).toBe(false);
    expect(() => assertEventIsBookable(inOneHour())).not.toThrow();
  });
  it("treats past events as started and not bookable", () => {
    expect(hasEventStarted(oneHourAgo())).toBe(true);
    expect(() => assertEventIsBookable(oneHourAgo())).toThrow(/already started/);
  });
});

describe("assertBookingCancellable", () => {
  it("allows cancelling a confirmed booking before the event", () => {
    expect(() => assertBookingCancellable("CONFIRMED", inOneHour())).not.toThrow();
  });
  it("rejects cancelling an already-cancelled booking", () => {
    expect(() => assertBookingCancellable("CANCELLED", inOneHour())).toThrow(/already been cancelled/);
  });
  it("rejects cancelling once the event has started", () => {
    expect(() => assertBookingCancellable("CONFIRMED", oneHourAgo())).toThrow(/already started/);
  });
});

describe("calculateTotalPrice", () => {
  it("multiplies ticket price by the number of tickets", () => {
    expect(calculateTotalPrice(49.99, 3)).toBe(149.97);
  });
});
