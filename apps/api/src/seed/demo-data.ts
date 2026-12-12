/**
 * Showcase data for the live demo. Pure and deterministic: every date is derived
 * from the `now` you pass in, so the board never goes stale and tests can pin the clock.
 *
 * Demo accounts (password for all: Password123)
 *   admin@eventhub.dev (ADMIN) · user@eventhub.dev · aarav/meera/kabir/ananya/rohan @eventhub.dev
 */
export const DEMO_PASSWORD = "Password123";

export type DemoUser = { email: string; role: "USER" | "ADMIN" };
export type DemoEvent = {
  eventCode: string; name: string; venue: string; category: string;
  dateTime: Date; ticketPrice: number;
  /** Seats on sale BEFORE the demo bookings below are applied. */
  seats: number;
};
export type DemoBooking = {
  email: string; eventCode: string; tickets: number;
  status: "CONFIRMED" | "CANCELLED"; bookedAt: Date;
};

export const DEMO_USERS: DemoUser[] = [
  { email: "admin@eventhub.dev", role: "ADMIN" },
  { email: "user@eventhub.dev", role: "USER" },
  { email: "aarav@eventhub.dev", role: "USER" },
  { email: "meera@eventhub.dev", role: "USER" },
  { email: "kabir@eventhub.dev", role: "USER" },
  { email: "ananya@eventhub.dev", role: "USER" },
  { email: "rohan@eventhub.dev", role: "USER" },
];

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Midnight UTC of the calendar day `days` after `now`, plus an Asia/Kolkata wall-clock time. */
export function inDays(now: Date, days: number, istHour: number, istMinute = 0): Date {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(midnight + days * DAY + (istHour * 60 + istMinute - 330) * 60_000);
}

type EventSeed = Omit<DemoEvent, "dateTime"> & { days: number; hour: number; minute?: number };

const EVENT_SEEDS: EventSeed[] = [
  // concerts
  { eventCode: "JAZZ-01", name: "Blue Note Jazz Night", venue: "Piano Man Jazz Club, New Delhi", category: "concert", days: 5, hour: 20, ticketPrice: 800, seats: 14 },
  { eventCode: "SUNB-02", name: "Neon Nights Live", venue: "Mahalaxmi Racecourse, Mumbai", category: "concert", days: 3, hour: 19, minute: 30, ticketPrice: 2499, seats: 220 },
  { eventCode: "RAGA-03", name: "Raga & Rhythm — Classical Fusion", venue: "Chowdiah Memorial Hall, Bengaluru", category: "concert", days: 9, hour: 18, minute: 30, ticketPrice: 1200, seats: 150 },
  { eventCode: "INDI-04", name: "Indie Orchard Open-Air", venue: "Phoenix Marketcity Lawns, Pune", category: "concert", days: 26, hour: 16, ticketPrice: 1800, seats: 400 },
  // conferences
  { eventCode: "DEVC-05", name: "DevCon India 2027", venue: "Bangalore International Centre", category: "conference", days: 21, hour: 9, ticketPrice: 2500, seats: 180 },
  { eventCode: "AIFS-06", name: "AI Founders Summit", venue: "HICC Novotel, Hyderabad", category: "conference", days: 34, hour: 9, minute: 30, ticketPrice: 3500, seats: 90 },
  // sports
  { eventCode: "IPLF-07", name: "T20 League Final", venue: "Narendra Modi Stadium, Ahmedabad", category: "sports", days: 30, hour: 19, ticketPrice: 3000, seats: 600 },
  { eventCode: "HOOP-08", name: "Streetball Showdown 3x3", venue: "Sector 17 Courts, Chandigarh", category: "sports", days: 7, hour: 17, ticketPrice: 300, seats: 18 },
  { eventCode: "MRTH-09", name: "Midnight 10K Run", venue: "Marine Drive, Mumbai", category: "sports", days: 16, hour: 5, minute: 30, ticketPrice: 900, seats: 40 },
  { eventCode: "KABD-10", name: "Pro Kabaddi Derby", venue: "GMC Balayogi Stadium, Hyderabad", category: "sports", days: 13, hour: 20, ticketPrice: 700, seats: 55 },
  // theatre
  { eventCode: "HAML-11", name: "Hamlet — a modern retelling", venue: "Prithvi Theatre, Mumbai", category: "theatre", days: 11, hour: 19, minute: 30, ticketPrice: 600, seats: 60 },
  { eventCode: "IMPR-12", name: "Improv Comedy Late Show", venue: "The Habitat, New Delhi", category: "theatre", days: 4, hour: 21, ticketPrice: 450, seats: 20 },
  { eventCode: "MUGH-13", name: "Mughal-e-Azam: The Musical", venue: "NCPA Jamshed Bhabha Theatre, Mumbai", category: "theatre", days: 40, hour: 19, ticketPrice: 1500, seats: 40 },
  // workshops
  { eventCode: "TDDW-14", name: "TDD & Clean Code Workshop", venue: "Incubyte HQ, Ahmedabad", category: "workshop", days: 12, hour: 10, ticketPrice: 1200, seats: 35 },
  { eventCode: "POTT-15", name: "Pottery & Chai Weekend", venue: "Studio Mitti, Jaipur", category: "workshop", days: 19, hour: 11, ticketPrice: 1500, seats: 20 },
  { eventCode: "PHOT-16", name: "Street Photography Walk", venue: "Fort Kochi, Kochi", category: "workshop", days: 8, hour: 6, minute: 30, ticketPrice: 650, seats: 16 },
];

export function buildDemoEvents(now: Date): DemoEvent[] {
  return EVENT_SEEDS.map(({ days, hour, minute, ...rest }) => ({ ...rest, dateTime: inDays(now, days, hour, minute ?? 0) }));
}

type BookingSeed = [email: string, eventCode: string, tickets: number, status: "CONFIRMED" | "CANCELLED", hoursAgo: number];

const BOOKING_SEEDS: BookingSeed[] = [
  // user@eventhub.dev — what the "My Bookings" showcase shows
  ["user", "SUNB-02", 2, "CONFIRMED", 30],
  ["user", "HAML-11", 3, "CONFIRMED", 52],
  ["user", "JAZZ-01", 2, "CONFIRMED", 20],
  ["user", "DEVC-05", 1, "CANCELLED", 100],
  ["user", "KABD-10", 4, "CONFIRMED", 8],
  // JAZZ-01 -> 4 left
  ["aarav", "JAZZ-01", 4, "CONFIRMED", 70],
  ["meera", "JAZZ-01", 4, "CONFIRMED", 45],
  // HOOP-08 -> sold out
  ["aarav", "HOOP-08", 6, "CONFIRMED", 120],
  ["kabir", "HOOP-08", 5, "CONFIRMED", 96],
  ["ananya", "HOOP-08", 4, "CONFIRMED", 72],
  ["rohan", "HOOP-08", 3, "CONFIRMED", 60],
  // MRTH-09 -> 3 left
  ["aarav", "MRTH-09", 10, "CONFIRMED", 140],
  ["meera", "MRTH-09", 12, "CONFIRMED", 110],
  ["rohan", "MRTH-09", 9, "CONFIRMED", 90],
  ["kabir", "MRTH-09", 6, "CONFIRMED", 50],
  // IMPR-12 -> 3 left
  ["ananya", "IMPR-12", 6, "CONFIRMED", 65],
  ["kabir", "IMPR-12", 4, "CONFIRMED", 40],
  ["aarav", "IMPR-12", 4, "CONFIRMED", 28],
  ["rohan", "IMPR-12", 3, "CONFIRMED", 12],
  // PHOT-16 -> 4 left
  ["meera", "PHOT-16", 7, "CONFIRMED", 80],
  ["ananya", "PHOT-16", 5, "CONFIRMED", 33],
  // a spread of everyday bookings
  ["admin", "HAML-11", 2, "CONFIRMED", 36],
  ["meera", "SUNB-02", 4, "CONFIRMED", 26],
  ["kabir", "SUNB-02", 2, "CONFIRMED", 18],
  ["rohan", "KABD-10", 2, "CANCELLED", 47],
  ["ananya", "AIFS-06", 2, "CONFIRMED", 58],
  ["aarav", "DEVC-05", 3, "CONFIRMED", 75],
  ["kabir", "IPLF-07", 4, "CONFIRMED", 22],
  ["meera", "TDDW-14", 2, "CONFIRMED", 15],
  ["rohan", "MUGH-13", 2, "CONFIRMED", 44],
];

export function buildDemoBookings(now: Date): DemoBooking[] {
  return BOOKING_SEEDS.map(([who, eventCode, tickets, status, hoursAgo]) => ({
    email: who + "@eventhub.dev", eventCode, tickets, status,
    bookedAt: new Date(now.getTime() - hoursAgo * HOUR),
  }));
}
