import { describe, expect, it } from "vitest";
import { LOW_STOCK_THRESHOLD, getEventStatus } from "./eventStatus";

const now = Date.parse("2026-12-12T10:00:00Z");
const ev = (over: { dateTime?: string; seatsAvailable?: number } = {}) => ({
  dateTime: "2026-12-13T10:00:00Z", seatsAvailable: 60, ...over,
});

// The API exposes seatsAvailable only (no total), so urgency is an absolute threshold.
describe("getEventStatus", () => {
  it("is open for a future event with seats", () => {
    expect(getEventStatus(ev(), now)).toEqual({ started: false, soldOut: false, lowStock: false, bookable: true });
  });
  it("marks started events as not bookable (boundary: starting right now)", () => {
    const s = getEventStatus(ev({ dateTime: "2026-12-12T10:00:00Z" }), now);
    expect(s.started).toBe(true);
    expect(s.bookable).toBe(false);
  });
  it("marks sold-out events as not bookable", () => {
    const s = getEventStatus(ev({ seatsAvailable: 0 }), now);
    expect(s.soldOut).toBe(true);
    expect(s.bookable).toBe(false);
  });
  it("flags low stock at exactly the threshold but not above", () => {
    expect(LOW_STOCK_THRESHOLD).toBe(10);
    expect(getEventStatus(ev({ seatsAvailable: 10 }), now).lowStock).toBe(true);
    expect(getEventStatus(ev({ seatsAvailable: 11 }), now).lowStock).toBe(false);
  });
  it("never flags low stock for sold-out or started events", () => {
    expect(getEventStatus(ev({ seatsAvailable: 0 }), now).lowStock).toBe(false);
    expect(getEventStatus(ev({ seatsAvailable: 5, dateTime: "2026-12-11T10:00:00Z" }), now).lowStock).toBe(false);
  });
});
