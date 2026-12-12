"use client";
import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { api, EventItem, SearchFilters } from "@/lib/api";
import { useLoader } from "@/lib/useLoader";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import EventCard from "@/components/EventCard";
import BookingModal from "@/components/BookingModal";
import { CardSkeletonGrid, ErrorCard, WakeNotice } from "@/components/Skeleton";
import FilterBar from "@/components/FilterBar";
import LiveBoard from "@/components/LiveBoard";
import EventRain from "@/components/EventRain";
import { Starburst, DoodleStar, DoodleArrow } from "@/components/ui";
import { stagger, pop, spinIn } from "@/components/motion";
import { getEventStatus } from "@/lib/eventStatus";

const STEPS = [
  { n: "01", title: "Browse", body: "Filter by name, venue, category, date or price." },
  { n: "02", title: "Book", body: "Pick seats before the countdown hits zero." },
  { n: "03", title: "Show up", body: "Your ticket stub lives under My Bookings." },
];

export default function Home() {
  const { user, ready } = useAuth();
  const toast = useToast();
  const reduce = useReducedMotion();
  const [filters, setFilters] = useState<SearchFilters>({});
  const [applied, setApplied] = useState<SearchFilters>({});
  const [active, setActive] = useState<EventItem | null>(null);

  const isFiltered = Object.values(applied).some((v) => (v ?? "").trim() !== "");
  const userId = user?.id;
  // userId is a dependency on purpose: signing in or out switches protected/public endpoints.
  const fetchEvents = useCallback(
    () => (isFiltered ? api.searchEvents(applied) : api.listEvents()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [applied, isFiltered, userId],
  );
  const { data, status, error, reload } = useLoader<EventItem[]>(fetchEvents, ready);
  const events = useMemo(() => data ?? [], [data]);
  const pending = status === "loading" || status === "waking" || !ready;

  const featuredId = useMemo(() => {
    const urgent = events.find((e) => getEventStatus(e).lowStock);
    return (urgent ?? events[0])?.id;
  }, [events]);

  const listedLabel = pending ? "Loading…" : status === "error" ? "Unavailable" : events.length + " listed";

  return (
    <div className="relative">
      <EventRain columns={9} />

      <section className="relative z-10 mb-14 overflow-visible pb-4 pt-2 sm:mb-20">
        <div className="pointer-events-none absolute right-[6%] top-2 hidden sm:block" aria-hidden="true">
          <DoodleStar className="floaty w-10 sm:w-12" />
        </div>
        <div className="pointer-events-none absolute left-[-0.5rem] top-[42%] hidden md:block" aria-hidden="true">
          <DoodleArrow className="floaty w-28 -rotate-6 opacity-80" />
        </div>

        <motion.div
          className="absolute right-[2%] top-8 z-20 hidden w-36 md:block lg:right-[4%] lg:top-4 lg:w-44"
          variants={spinIn}
          initial={reduce ? false : "hidden"}
          animate="show"
          aria-hidden="true"
        >
          <Starburst>
            <span className="font-hand text-xl leading-tight text-white lg:text-2xl">seats go fast!</span>
          </Starburst>
        </motion.div>

        <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow mb-4">
          / Introducing /
        </motion.p>

        <h1 className="wordmark relative text-[clamp(3.6rem,13vw,9.5rem)]" aria-label="Event Hub">
          <span className="reveal-mask block">
            <motion.span
              className="reveal-line block"
              initial={reduce ? false : { y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
            >
              EVENT
            </motion.span>
          </span>
          <span className="reveal-mask block">
            <motion.span
              className="reveal-line block"
              initial={reduce ? false : { y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.08 }}
            >
              <span className="hl">HUB</span>
            </motion.span>
          </span>
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-display text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl"
            >
              Book the moments that <span className="hl">matter.</span>
            </motion.p>
            <motion.p
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.28 }}
              className="mt-4 max-w-xl text-base leading-relaxed text-inksoft sm:text-lg sm:leading-8"
            >
              Concerts, conferences, matches and theatre — find an event and lock your seats
              before the good nights sell out.
            </motion.p>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34 }}
              className="mt-7 flex flex-wrap gap-3"
            >
              <a href="#events" className="btn-go">Browse events</a>
              {!user && <Link href="/register" className="btn-ghost">Create account</Link>}
            </motion.div>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: 2 }}
            transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.3 }}
          >
            <LiveBoard events={events} status={ready ? status : "loading"} />
          </motion.div>
        </div>
      </section>

      <motion.section
        className="relative z-10 mb-12"
        initial={reduce ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.35 }}
        variants={stagger}
      >
        <p className="eyebrow mb-4">/ How it works /</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((s) => (
            <motion.div key={s.n} variants={pop} className="sticker-sm p-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-inksoft">{s.n}</p>
              <p className="mt-1 font-display text-xl font-black uppercase tracking-tight">{s.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-inksoft">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <section id="events" className="relative z-10 scroll-mt-28">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-1">/ On the board /</p>
            <h2 className="font-display text-3xl font-black uppercase tracking-tight sm:text-4xl">
              Upcoming <span className="hl">events</span>
            </h2>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-inksoft">{listedLabel}</p>
        </div>

        <div className="mb-6">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onSearch={() => setApplied({ ...filters })}
            onClear={() => { setFilters({}); setApplied({}); }}
          />
        </div>

        <WakeNotice status={status} />
        {pending ? (
          <CardSkeletonGrid />
        ) : status === "error" ? (
          <ErrorCard message={error} onRetry={() => reload()} />
        ) : events.length === 0 ? (
          <div className="sticker px-6 py-16 text-center">
            <p className="font-display text-2xl font-black">{isFiltered ? "No events match those filters." : "No events on the board right now."}</p>
            <p className="mt-2 text-sm text-inksoft">{isFiltered ? "Try widening the search or clearing the filters." : "New events are added regularly — check back soon."}</p>
            {isFiltered && (
              <button type="button" onClick={() => { setFilters({}); setApplied({}); }} className="btn-ghost mt-6 !min-h-[44px]">Clear filters</button>
            )}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {events.map((ev, i) => (
              <EventCard
                key={ev.id}
                ev={ev}
                featured={ev.id === featuredId}
                tilt={i % 2 === 0 ? 1 : -1}
                canBook={ready && !!user}
                onBook={(e) => {
                  if (!user) { toast("Please sign in to book", "info"); return; }
                  setActive(e);
                }}
              />
            ))}
          </motion.div>
        )}
      </section>

      <BookingModal
        ev={active}
        onClose={() => setActive(null)}
        onBooked={() => { toast("Tickets booked!", "success"); reload({ silent: true }); }}
      />
    </div>
  );
}
