"use client";
import { motion, useReducedMotion } from "framer-motion";
import { settle } from "./motion";
import { EventItem } from "@/lib/api";
import { getEventStatus } from "@/lib/eventStatus";
import { Tape } from "./ui";

const CATEGORY_COLOR: Record<string, string> = {
  concert: "#FF4D8D",
  conference: "#38BDF8",
  sports: "#A3E635",
  theatre: "#8B5CF6",
  workshop: "#FFD02F",
};

type Props = {
  ev: EventItem;
  onBook: (e: EventItem) => void;
  canBook: boolean;
  featured?: boolean;
  tilt?: 1 | -1;
};

export default function EventCard({ ev, onBook, canBook, featured, tilt = 1 }: Props) {
  const reduce = useReducedMotion();
  const { started, soldOut, lowStock, bookable } = getEventStatus(ev);
  const d = new Date(ev.dateTime);
  const day = d.getDate();
  const month = d.toLocaleString(undefined, { month: "short" });
  const strip = CATEGORY_COLOR[ev.category] ?? "#FFD02F";

  return (
    <motion.article
      variants={settle(tilt)}
      whileHover={reduce ? undefined : { y: -6, rotate: tilt * 1.5 }}
      className="sticker sticker-hover relative flex flex-col overflow-hidden p-5 pl-6"
      style={{ rotate: reduce ? 0 : tilt * 0.6 }}
    >
      <span className="category-strip" style={{ background: strip }} aria-hidden="true" />
      {featured && (
        <span data-testid="featured-tape">
          <Tape className="-top-2 left-1/2 -translate-x-1/2 -rotate-2" pink />
        </span>
      )}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div
          className="sticker-sm flex min-w-[3.25rem] flex-col items-center px-2 py-1.5"
          aria-label={d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        >
          <span data-testid="event-day" className="font-display text-2xl font-black leading-none tabular-nums text-ink">
            {day}
          </span>
          <span data-testid="event-month" className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-inksoft">
            {month}
          </span>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="chip capitalize">{ev.category}</span>
          <span className="font-display text-xl font-black text-ink">₹{ev.ticketPrice}</span>
        </div>
      </div>
      <h3 className="mb-1 font-display text-xl font-black tracking-tight text-ink">{ev.name}</h3>
      {lowStock && (
        <p className="mb-1 font-hand text-base font-semibold text-hotpink">Only {ev.seatsAvailable} left!</p>
      )}
      <p className="text-sm text-inksoft">{ev.venue}</p>
      <p className="mb-4 font-mono text-[11px] uppercase tracking-wider text-inksoft">
        {ev.eventCode} · {d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
      </p>
      <div className="mt-auto">
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">
          {soldOut ? "No seats left" : ev.seatsAvailable + " seats left"}
        </p>
        <button
          type="button"
          disabled={!bookable || !canBook}
          onClick={() => onBook(ev)}
          className={"w-full " + (bookable && canBook ? "btn-go" : "btn-ghost opacity-50")}
        >
          {started ? "Event started" : soldOut ? "Sold out" : !canBook ? "Sign in to book" : "Book tickets"}
        </button>
      </div>
    </motion.article>
  );
}
