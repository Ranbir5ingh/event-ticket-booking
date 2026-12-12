import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, api, buildSearchQuery } from "./api";

describe("buildSearchQuery", () => {
  it("includes only the filters that were filled in, using the API's parameter names", () => {
    expect(buildSearchQuery({ name: " jazz ", category: "", venue: undefined, priceMax: "800" })).toBe("name=jazz&priceMax=800");
  });
  it("converts date inputs to ISO strings for dateFrom/dateTo", () => {
    const q = new URLSearchParams(buildSearchQuery({ dateFrom: "2027-01-10", dateTo: "2027-01-20" }));
    expect(q.get("dateFrom")).toBe(new Date("2027-01-10T00:00:00").toISOString());
    expect(q.get("dateTo")).toBe(new Date("2027-01-20T23:59:59").toISOString());
  });
  it("returns an empty string when nothing is set", () => {
    expect(buildSearchQuery({})).toBe("");
  });
});

describe("api client", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("books tickets with { tickets } and the bearer token", async () => {
    localStorage.setItem("eventhub_token", "tok");
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "b1" }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await api.book("e1", 2);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/events\/e1\/book$/);
    expect(JSON.parse(init.body)).toEqual({ tickets: 2 });
    expect(init.headers.Authorization).toBe("Bearer tok");
  });

  it("surfaces the API's { error: { code, message } } envelope as ApiError", async () => {
    // A fresh Response per call: a body can only be read once.
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(JSON.stringify({ error: { code: "CONFLICT", message: "Duplicate code" } }), { status: 409 })));
    await expect(api.createEvent({ eventCode: "X" })).rejects.toMatchObject({ status: 409, code: "CONFLICT", message: "Duplicate code" });
    await expect(api.createEvent({ eventCode: "X" })).rejects.toBeInstanceOf(ApiError);
  });
});
