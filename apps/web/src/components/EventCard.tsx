"use client";
import { motion } from "framer-motion";
import { rise } from "./motion";
import { EventItem } from "@/lib/api";
import { getEventStatus } from "@/lib/eventStatus";

const fmtDate = (d: string) => new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

type Props = { ev: EventItem; onBook: (e: EventItem) => void; canBook: boolean };

export default function EventCard({ ev, onBook, canBook }: Props) {
  const { started, soldOut, lowStock, bookable } = getEventStatus(ev);
  return (
    <motion.article variants={rise} whileHover={{ y: -4 }}
      className="sticker sticker-hover flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="chip capitalize">{ev.category}</span>
        <span className="font-display text-lg font-black text-ink">₹{ev.ticketPrice}</span>
      </div>
      <h3 className="mb-1 font-display text-xl font-black tracking-tight text-ink">{ev.name}</h3>
      {lowStock && (
        <p className="mb-1 font-hand text-base font-semibold text-hotpink">Only {ev.seatsAvailable} left!</p>
      )}
      <p className="text-sm text-inksoft">{ev.venue}</p>
      <p className="mb-4 font-mono text-[11px] uppercase tracking-wider text-inksoft">{fmtDate(ev.dateTime)}</p>
      <div className="mt-auto">
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">
          {soldOut ? "No seats left" : ev.seatsAvailable + " seats left"}
        </p>
        <button type="button" disabled={!bookable || !canBook} onClick={() => onBook(ev)}
          className={"w-full " + (bookable && canBook ? "btn-go" : "btn-ghost opacity-50")}>
          {started ? "Event started" : soldOut ? "Sold out" : !canBook ? "Sign in to book" : "Book tickets"}
        </button>
      </div>
    </motion.article>
  );
}
