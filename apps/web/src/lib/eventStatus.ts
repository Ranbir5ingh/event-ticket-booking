export type EventLike = { dateTime: string; seatsAvailable: number };

/** The API exposes seats remaining (not capacity), so urgency is an absolute threshold. */
export const LOW_STOCK_THRESHOLD = 10;

export type EventStatus = {
  started: boolean;
  soldOut: boolean;
  /** Few seats remain on an event that can still be booked. */
  lowStock: boolean;
  bookable: boolean;
};

/** Pure view-model for an event; `now` is injectable so it is trivially testable. */
export function getEventStatus(ev: EventLike, now: number = Date.now()): EventStatus {
  const started = new Date(ev.dateTime).getTime() <= now;
  const soldOut = ev.seatsAvailable <= 0;
  const bookable = !started && !soldOut;
  const lowStock = bookable && ev.seatsAvailable <= LOW_STOCK_THRESHOLD;
  return { started, soldOut, lowStock, bookable };
}
