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
      <section className="mb-12">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow mb-3">/ Discover /</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
          className="max-w-3xl font-display text-5xl font-black uppercase leading-[0.92] tracking-tight text-ink sm:text-6xl">
          Book the moments<br />
          that <span className="hl">matter.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}
          className="mt-4 max-w-xl text-base leading-relaxed text-inksoft">
          Concerts, conferences, matches and theatre — find an event and lock your seats before they go.
        </motion.p>
        <p className="mt-3 font-hand text-xl text-hotpink">psst — seats go fast on the good nights</p>

        <motion.form initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          aria-label="Search and filter events"
          onSubmit={(e) => { e.preventDefault(); load(filters); }}
          className="sticker mt-8 grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <input aria-label="Event name" placeholder="Name" value={filters.name ?? ""} onChange={set("name")} className="field col-span-2" />
          <input aria-label="Venue" placeholder="Venue" value={filters.venue ?? ""} onChange={set("venue")} className="field" />
          <select aria-label="Category" value={filters.category ?? ""} onChange={set("category")} className="field">
            <option value="">Any category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input aria-label="Minimum price" type="number" min={0} placeholder="Min ₹" value={filters.priceMin ?? ""} onChange={set("priceMin")} className="field" />
          <input aria-label="Maximum price" type="number" min={0} placeholder="Max ₹" value={filters.priceMax ?? ""} onChange={set("priceMax")} className="field" />
          <input aria-label="From date" type="date" value={filters.dateFrom ?? ""} onChange={set("dateFrom")} className="field" />
          <input aria-label="To date" type="date" value={filters.dateTo ?? ""} onChange={set("dateTo")} className="field" />
          <button type="submit" className="btn-go col-span-2 sm:col-span-1">Search</button>
          <button type="button" onClick={() => { setFilters({}); load(); }} className="btn-ghost">Clear</button>
        </motion.form>
      </section>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : events.length === 0 ? (
        <div className="sticker py-16 text-center">
          <p className="font-display text-2xl font-black">No events found.</p>
          <p className="mt-2 text-sm text-inksoft">Try clearing filters or check back later.</p>
        </div>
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
