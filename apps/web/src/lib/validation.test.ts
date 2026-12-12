import { describe, expect, it } from "vitest";
import { validateTickets } from "./validation";

// Mirrors the server rule: a whole number, at least 1, not above the seats available.
describe("validateTickets", () => {
  it("accepts a whole number within range", () => {
    expect(validateTickets(2, 10)).toBeNull();
    expect(validateTickets(10, 10)).toBeNull();
  });

  it("rejects zero and negative counts", () => {
    expect(validateTickets(0, 10)).toMatch(/at least 1/i);
    expect(validateTickets(-3, 10)).toMatch(/at least 1/i);
  });

  it("rejects fractional counts", () => {
    expect(validateTickets(1.5, 10)).toMatch(/whole number/i);
  });

  it("rejects NaN", () => {
    expect(validateTickets(Number.NaN, 10)).toMatch(/whole number/i);
  });

  it("rejects more tickets than seats available", () => {
    expect(validateTickets(11, 10)).toMatch(/only 10/i);
  });
});
