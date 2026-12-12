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
    <motion.article variants={rise} whileHover={{ y: -6 }}
      className="group flex flex-col rounded-2xl border border-white/10 bg-ink-soft p-5 shadow-lg transition-shadow hover:shadow-glow">
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium capitalize text-brand-400">{ev.category}</span>
        <span className="text-lg font-bold text-white">₹{ev.ticketPrice}</span>
      </div>
      <h3 className="mb-1 text-lg font-semibold text-white">{ev.name}</h3>
      {lowStock && <p className="mb-1 text-xs font-medium text-amber-300">Only {ev.seatsAvailable} left</p>}
      <p className="text-sm text-white/50">{ev.venue}</p>
      <p className="mb-4 text-sm text-white/40">{fmtDate(ev.dateTime)}</p>
      <div className="mt-auto">
        <p className="mb-3 text-xs text-white/50">{soldOut ? "No seats left" : ev.seatsAvailable + " seats left"}</p>
        <button disabled={!bookable || !canBook} onClick={() => onBook(ev)}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40">
          {started ? "Event started" : soldOut ? "Sold out" : !canBook ? "Sign in to book" : "Book tickets"}
        </button>
      </div>
    </motion.article>
  );
}
