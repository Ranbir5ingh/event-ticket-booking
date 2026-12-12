"use client";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { api, EventItem, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import EventCard from "@/components/EventCard";
import BookingModal from "@/components/BookingModal";
import { CardSkeleton } from "@/components/Skeleton";
import { stagger } from "@/components/motion";

export default function Home() {
  const { user, ready } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [active, setActive] = useState<EventItem | null>(null);

  const load = useCallback(async (search?: string) => {
    setLoading(true);
    try {
      const data = search ? await api.searchEvents({ q: search }) : await api.listEvents();
      setEvents(data);
    } catch (e) { toast(e instanceof ApiError ? e.message : "Failed to load events", "error"); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <section className="mb-12 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 24 }}
          className="bg-gradient-to-br from-white via-white to-brand-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
          Book the moments<br />that matter.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="mx-auto mt-4 max-w-xl text-white/50">
          Concerts, workshops, matches and more — discover events and grab your seats in seconds.
        </motion.p>
        <motion.form initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          onSubmit={(e) => { e.preventDefault(); load(q.trim() || undefined); }}
          className="mx-auto mt-8 flex max-w-md gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events, venues, categories…"
            className="flex-1 rounded-xl border border-white/10 bg-ink-soft px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-brand" />
          <button className="rounded-xl bg-brand px-5 text-sm font-medium text-white hover:bg-brand-600">Search</button>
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
      <BookingModal ev={active} onClose={() => setActive(null)} onBooked={() => { toast("Tickets booked!", "success"); load(); }} />
    </div>
  );
}
