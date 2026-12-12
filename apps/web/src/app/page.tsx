"use client";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { api, EventItem, ApiError, SearchFilters } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import EventCard from "@/components/EventCard";
import BookingModal from "@/components/BookingModal";
import { CardSkeleton } from "@/components/Skeleton";
import { stagger } from "@/components/motion";

const CATEGORIES = ["concert", "conference", "sports", "theatre"];
const input = "rounded-xl border border-white/10 bg-ink-soft px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-brand";

export default function Home() {
  const { user, ready } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [active, setActive] = useState<EventItem | null>(null);

  const load = useCallback(async (f: SearchFilters = {}) => {
    setLoading(true);
    try {
      const hasFilter = Object.values(f).some((v) => (v ?? "").trim() !== "");
      setEvents(hasFilter ? await api.searchEvents(f) : await api.listEvents());
    } catch (e) { toast(e instanceof ApiError ? e.message : "Failed to load events", "error"); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const set = (k: keyof SearchFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div>
      <section className="mb-10 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 24 }}
          className="bg-gradient-to-br from-white via-white to-brand-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
          Book the moments<br />that matter.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="mx-auto mt-4 max-w-xl text-white/50">
          Concerts, conferences, matches and theatre — discover events and grab your seats in seconds.
        </motion.p>
        <motion.form initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          aria-label="Search and filter events"
          onSubmit={(e) => { e.preventDefault(); load(filters); }}
          className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          <input aria-label="Event name" placeholder="Name" value={filters.name ?? ""} onChange={set("name")} className={input + " col-span-2"} />
          <input aria-label="Venue" placeholder="Venue" value={filters.venue ?? ""} onChange={set("venue")} className={input} />
          <select aria-label="Category" value={filters.category ?? ""} onChange={set("category")} className={input}>
            <option value="">Any category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input aria-label="Minimum price" type="number" min={0} placeholder="Min ₹" value={filters.priceMin ?? ""} onChange={set("priceMin")} className={input} />
          <input aria-label="Maximum price" type="number" min={0} placeholder="Max ₹" value={filters.priceMax ?? ""} onChange={set("priceMax")} className={input} />
          <input aria-label="From date" type="date" value={filters.dateFrom ?? ""} onChange={set("dateFrom")} className={input} />
          <input aria-label="To date" type="date" value={filters.dateTo ?? ""} onChange={set("dateTo")} className={input} />
          <button className="col-span-2 rounded-xl bg-brand px-5 text-sm font-medium text-white hover:bg-brand-600 sm:col-span-1">Search</button>
          <button type="button" onClick={() => { setFilters({}); load(); }} className="rounded-xl border border-white/15 px-4 py-2.5 text-sm text-white/70 hover:bg-white/10">Clear</button>
        </motion.form>
      </section>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : events.length === 0 ? (
        <p className="py-20 text-center text-white/40">No events found.</p>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <EventCard key={ev.id} ev={ev} canBook={ready && !!user}
              onBook={(e) => { if (!user) { toast("Please sign in to book", "info"); return; } setActive(e); }} />
          ))}
        </motion.div>
      )}
      <BookingModal ev={active} onClose={() => setActive(null)} onBooked={() => { toast("Tickets booked!", "success"); load(filters); }} />
    </div>
  );
}
