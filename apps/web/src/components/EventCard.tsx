"use client";
import { motion } from "framer-motion";
import { rise } from "./motion";
import { EventItem } from "@/lib/api";

const fmtDate = (d: string) => new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function EventCard({ ev, onBook, canBook }: { ev: EventItem; onBook: (e: EventItem) => void; canBook: boolean }) {
  const started = new Date(ev.dateTime).getTime() <= Date.now();
  const soldOut = ev.seatsAvailable <= 0;
  // Urgency cue: 10% or fewer seats remain (and the event is still bookable).
  const lowStock = !soldOut && !started && ev.seatsAvailable <= ev.totalSeats * 0.1;
  const pct = Math.round((1 - ev.seatsAvailable / Math.max(ev.totalSeats, 1)) * 100);
  return (
    <motion.article variants={rise} whileHover={{ y: -6 }}
      className="group flex flex-col rounded-2xl border border-white/10 bg-ink-soft p-5 shadow-lg transition-shadow hover:shadow-glow">
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium text-brand-400">{ev.category}</span>
        <span className="text-lg font-bold text-white">₹{ev.price}</span>
      </div>
      <h3 className="mb-1 text-lg font-semibold text-white">{ev.name}</h3>
      {lowStock && <p className="mb-1 text-xs font-medium text-amber-300">Only {ev.seatsAvailable} left</p>}
      <p className="text-sm text-white/50">{ev.venue}</p>
      <p className="mb-4 text-sm text-white/40">{fmtDate(ev.dateTime)}</p>
      <div className="mt-auto">
        <div className="mb-1 flex justify-between text-xs text-white/50">
          <span>{ev.seatsAvailable} of {ev.totalSeats} left</span><span>{pct}% booked</span>
        </div>
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div initial={{ width: 0 }} animate={{ width: pct + "%" }} transition={{ duration: 0.8 }}
            className="h-full rounded-full bg-gradient-to-r from-brand to-accent" />
        </div>
        <button disabled={started || soldOut || !canBook} onClick={() => onBook(ev)}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40">
          {started ? "Event started" : soldOut ? "Sold out" : !canBook ? "Sign in to book" : "Book tickets"}
        </button>
      </div>
    </motion.article>
  );
}
