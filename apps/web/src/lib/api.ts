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

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const e = body?.error || {};
    throw new ApiError(res.status, e.code || "ERROR", e.message || "Request failed");
  }
  return body as T;
}

export const api = {
  register: (email: string, password: string, role?: string) =>
    req<{ token: string; user: User }>("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, ...(role ? { role } : {}) }) }),
  login: (email: string, password: string) =>
    req<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  listEvents: () => req<EventItem[]>("/api/events"),
  searchEvents: (filters: SearchFilters) => req<EventItem[]>("/api/events/search?" + buildSearchQuery(filters)),
  createEvent: (data: Partial<EventInput>) => req<EventItem>("/api/events", { method: "POST", body: JSON.stringify(data) }),
  updateEvent: (id: string, data: Partial<EventInput>) => req<EventItem>("/api/events/" + id, { method: "PUT", body: JSON.stringify(data) }),
  deleteEvent: (id: string) => req<void>("/api/events/" + id, { method: "DELETE" }),
  addSeats: (id: string, seats: number) => req<EventItem>("/api/events/" + id + "/add-seats", { method: "POST", body: JSON.stringify({ seats }) }),
  book: (id: string, tickets: number) => req<Booking>("/api/events/" + id + "/book", { method: "POST", body: JSON.stringify({ tickets }) }),
  myBookings: () => req<Booking[]>("/api/bookings/me"),
  cancel: (id: string) => req<Booking>("/api/bookings/" + id + "/cancel", { method: "POST" }),
};
