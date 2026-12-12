export type EventLike = { dateTime: string; totalSeats: number; seatsAvailable: number };

export type EventStatus = {
  started: boolean;
  soldOut: boolean;
  /** 10% or fewer seats remain on an event that can still be booked. */
  lowStock: boolean;
  percentBooked: number;
  bookable: boolean;
};

/** Pure view-model for an event; `now` is injectable so it is trivially testable. */
export function getEventStatus(ev: EventLike, now: number = Date.now()): EventStatus {
  const started = new Date(ev.dateTime).getTime() <= now;
  const soldOut = ev.seatsAvailable <= 0;
  const bookable = !started && !soldOut;
  const lowStock = bookable && ev.seatsAvailable <= ev.totalSeats * 0.1;
  const percentBooked = Math.round((1 - ev.seatsAvailable / Math.max(ev.totalSeats, 1)) * 100);
  return { started, soldOut, lowStock, percentBooked, bookable };
}
