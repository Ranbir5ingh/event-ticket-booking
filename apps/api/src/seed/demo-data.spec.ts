import { buildDemoBookings, buildDemoEvents, DEMO_USERS, inDays } from "./demo-data";

const NOW = new Date("2026-12-12T15:00:00.000Z");

describe("demo showcase data", () => {
  const events = buildDemoEvents(NOW);
  const bookings = buildDemoBookings(NOW);

  it("has 12-16 events, all in the future relative to the supplied clock", () => {
    expect(events.length).toBeGreaterThanOrEqual(12);
    expect(events.length).toBeLessThanOrEqual(16);
    for (const e of events) expect(e.dateTime.getTime()).toBeGreaterThan(NOW.getTime());
  });

  it("re-dates itself when the clock moves (never goes stale)", () => {
    const later = new Date("2027-06-01T09:00:00.000Z");
    for (const e of buildDemoEvents(later)) expect(e.dateTime.getTime()).toBeGreaterThan(later.getTime());
  });

  it("uses unique event codes and covers every category", () => {
    expect(new Set(events.map((e) => e.eventCode)).size).toBe(events.length);
    expect(new Set(events.map((e) => e.category))).toEqual(new Set(["concert", "conference", "sports", "theatre", "workshop"]));
  });

  it("varies prices", () => {
    const prices = events.map((e) => e.ticketPrice);
    expect(Math.min(...prices)).toBeLessThanOrEqual(500);
    expect(Math.max(...prices)).toBeGreaterThanOrEqual(3000);
  });

  it("only books known users and events, and never oversells", () => {
    const emails = new Set(DEMO_USERS.map((u) => u.email));
    const sold = new Map<string, number>();
    for (const b of bookings) {
      expect(emails.has(b.email)).toBe(true);
      expect(events.some((e) => e.eventCode === b.eventCode)).toBe(true);
      if (b.status === "CONFIRMED") sold.set(b.eventCode, (sold.get(b.eventCode) ?? 0) + b.tickets);
    }
    for (const e of events) expect(e.seats - (sold.get(e.eventCode) ?? 0)).toBeGreaterThanOrEqual(0);
  });

  it("leaves one sold-out event and several nearly sold out", () => {
    const sold = new Map<string, number>();
    for (const b of bookings) if (b.status === "CONFIRMED") sold.set(b.eventCode, (sold.get(b.eventCode) ?? 0) + b.tickets);
    const left = events.map((e) => e.seats - (sold.get(e.eventCode) ?? 0));
    expect(left.filter((n) => n === 0)).toHaveLength(1);
    expect(left.filter((n) => n > 0 && n <= 10).length).toBeGreaterThanOrEqual(3);
  });

  it("gives user@eventhub.dev several bookings, including a cancelled one, and other users some too", () => {
    const mine = bookings.filter((b) => b.email === "user@eventhub.dev");
    expect(mine.length).toBeGreaterThanOrEqual(4);
    expect(mine.some((b) => b.status === "CANCELLED")).toBe(true);
    expect(new Set(bookings.map((b) => b.email)).size).toBeGreaterThanOrEqual(5);
  });

  it("converts Asia/Kolkata wall time to UTC", () => {
    expect(inDays(NOW, 1, 19, 30).toISOString()).toBe("2026-12-13T14:00:00.000Z");
  });
});
