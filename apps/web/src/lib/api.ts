export type User = { id: string; email: string; role: "USER" | "ADMIN" };
export type EventItem = {
  id: string; eventCode: string; name: string; venue: string; category: string;
  dateTime: string; ticketPrice: number; seatsAvailable: number;
};
export type Booking = {
  id: string; userId: string; eventId: string; tickets: number; totalPrice: number;
  bookedAt: string; status: "CONFIRMED" | "CANCELLED"; event: EventItem;
};

/** Filters accepted by GET /api/events/search (names match the API's SearchEventsDto). */
export type SearchFilters = {
  name?: string; venue?: string; category?: string;
  dateFrom?: string; dateTo?: string; priceMin?: string; priceMax?: string;
};

/** Writable event fields for create/update (id and eventCode rules are enforced server-side). */
export type EventInput = Omit<EventItem, "id">;

/** Builds the query string, dropping blank filters and turning date inputs into ISO timestamps. */
export function buildSearchQuery(filters: SearchFilters): string {
  const params = new URLSearchParams();
  for (const [key, raw] of Object.entries(filters)) {
    const value = (raw ?? "").trim();
    if (!value) continue;
    if (key === "dateFrom") params.set(key, new Date(value + "T00:00:00").toISOString());
    else if (key === "dateTo") params.set(key, new Date(value + "T23:59:59").toISOString());
    else params.set(key, value);
  }
  return params.toString();
}

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const TOKEN_KEY = "eventhub_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

/** Network failures (status 0) and gateway/cold-start responses are worth retrying; client errors are not. */
export function isTransient(e: unknown): boolean {
  const s = (e as { status?: number } | null)?.status;
  return s === 0 || s === 502 || s === 503 || s === 504;
}

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(opts.headers || {}),
      },
    });
  } catch {
    throw new ApiError(0, "NETWORK", "Can't reach the server yet. The free demo API may be waking up — try again in a few seconds.");
  }
  const text = await res.text();
  let body: { error?: { code?: string; message?: string } } | null = null;
  try { body = text ? JSON.parse(text) : null; } catch { /* a sleeping host answers with HTML */ }
  if (!res.ok) {
    const e = body?.error || {};
    const waking = res.status === 502 || res.status === 503 || res.status === 504;
    throw new ApiError(res.status, e.code || (waking ? "UNAVAILABLE" : "ERROR"),
      e.message || (waking ? "The demo server is waking up — retrying…" : "Request failed"));
  }
  return body as T;
}

/** Tries the protected route; an expired token (401) falls back to the public preview. */
async function protectedFirst(protectedPath: string, publicPath: string): Promise<EventItem[]> {
  try { return await req<EventItem[]>(protectedPath); }
  catch (e) {
    if (e instanceof ApiError && e.status === 401) return req<EventItem[]>(publicPath);
    throw e;
  }
}

/** Fire-and-forget request that wakes a sleeping free-tier API while the page renders. */
export function warmUp(): void {
  if (typeof window === "undefined") return;
  fetch(BASE + "/health").catch(() => undefined);
}

export const api = {
  register: (email: string, password: string, role?: string) =>
    req<{ token: string; user: User }>("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, ...(role ? { role } : {}) }) }),
  login: (email: string, password: string) =>
    req<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  /** Signed-in users use the protected endpoints; signed-out visitors get the read-only preview. */
  listEvents: () => (tokenStore.get() ? protectedFirst("/api/events", "/api/public/events") : req<EventItem[]>("/api/public/events")),
  searchEvents: (filters: SearchFilters) => {
    const qs = "/search?" + buildSearchQuery(filters);
    return tokenStore.get() ? protectedFirst("/api/events" + qs, "/api/public/events" + qs) : req<EventItem[]>("/api/public/events" + qs);
  },
  createEvent: (data: Partial<EventInput>) => req<EventItem>("/api/events", { method: "POST", body: JSON.stringify(data) }),
  updateEvent: (id: string, data: Partial<EventInput>) => req<EventItem>("/api/events/" + id, { method: "PUT", body: JSON.stringify(data) }),
  deleteEvent: (id: string) => req<void>("/api/events/" + id, { method: "DELETE" }),
  addSeats: (id: string, seats: number) => req<EventItem>("/api/events/" + id + "/add-seats", { method: "POST", body: JSON.stringify({ seats }) }),
  book: (id: string, tickets: number) => req<Booking>("/api/events/" + id + "/book", { method: "POST", body: JSON.stringify({ tickets }) }),
  myBookings: () => req<Booking[]>("/api/bookings/me"),
  cancel: (id: string) => req<Booking>("/api/bookings/" + id + "/cancel", { method: "POST" }),
};
