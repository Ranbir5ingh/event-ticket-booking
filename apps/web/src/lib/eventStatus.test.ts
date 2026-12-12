import { describe, expect, it } from "vitest";
import { getEventStatus } from "./eventStatus";

const now = Date.parse("2026-12-12T10:00:00Z");
const ev = (over: { dateTime?: string; totalSeats?: number; seatsAvailable?: number } = {}) => ({
  dateTime: "2026-12-13T10:00:00Z", totalSeats: 100, seatsAvailable: 60, ...over,
});

describe("getEventStatus", () => {
  it("is open for a future event with seats", () => {
    expect(getEventStatus(ev(), now)).toEqual({ started: false, soldOut: false, lowStock: false, percentBooked: 40, bookable: true });
  });
  it("marks started events as not bookable (boundary: starting right now)", () => {
    expect(getEventStatus(ev({ dateTime: "2026-12-12T10:00:00Z" }), now).started).toBe(true);
    expect(getEventStatus(ev({ dateTime: "2026-12-12T10:00:00Z" }), now).bookable).toBe(false);
  });
  it("marks sold-out events as not bookable", () => {
    const s = getEventStatus(ev({ seatsAvailable: 0 }), now);
    expect(s.soldOut).toBe(true);
    expect(s.bookable).toBe(false);
    expect(s.percentBooked).toBe(100);
  });
  it("flags low stock at exactly 10% but not above", () => {
    expect(getEventStatus(ev({ seatsAvailable: 10 }), now).lowStock).toBe(true);
    expect(getEventStatus(ev({ seatsAvailable: 11 }), now).lowStock).toBe(false);
  });
  it("never flags low stock for sold-out or started events", () => {
    expect(getEventStatus(ev({ seatsAvailable: 0 }), now).lowStock).toBe(false);
    expect(getEventStatus(ev({ seatsAvailable: 5, dateTime: "2026-12-11T10:00:00Z" }), now).lowStock).toBe(false);
  });
  it("guards against zero total seats", () => {
    expect(getEventStatus(ev({ totalSeats: 0, seatsAvailable: 0 }), now).percentBooked).toBe(100);
  });
});
