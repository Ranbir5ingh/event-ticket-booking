"use client";
import { useEffect, useMemo, useState } from "react";
import { EventItem } from "@/lib/api";
import { getEventStatus, LOW_STOCK_THRESHOLD } from "@/lib/eventStatus";
import { LoadStatus } from "@/lib/useLoader";
import { Flag, Tape } from "./ui";
import { RowSkeleton } from "./Skeleton";

type Props = { events: EventItem[]; status?: LoadStatus };

function band(ev: EventItem): { label: "HIGH" | "MED" | "LOW"; tone: "high" | "med" | "low" } {
  const { soldOut, lowStock } = getEventStatus(ev);
  if (soldOut || lowStock || ev.seatsAvailable <= LOW_STOCK_THRESHOLD) return { label: "HIGH", tone: "high" };
  if (ev.seatsAvailable <= LOW_STOCK_THRESHOLD * 3) return { label: "MED", tone: "med" };
  return { label: "LOW", tone: "low" };
}

/** Tilted paper "live board" — patterned after RTO Shield's LiveScan sticker. */
export default function LiveBoard({ events, status = "ready" }: Props) {
  const feed = useMemo(
    () => events.filter((e) => new Date(e.dateTime).getTime() > Date.now()).slice(0, 8),
    [events],
  );
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (feed.length <= 3) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 2600);
    return () => window.clearInterval(id);
  }, [feed.length]);

  const rows = feed.length === 0
    ? []
    : Array.from({ length: Math.min(3, feed.length) }, (_, i) => feed[(tick + i) % feed.length]);

  return (
    <div className="sticker relative rotate-2" data-testid="live-board">
      <Tape className="-top-3 left-10 -rotate-6" />
      <Tape className="-top-3 right-8 rotate-3" pink />
      <div className="flex items-center justify-between border-b-2 border-dashed border-ink/20 px-5 py-3.5">
        <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em]">
          <span className="live-dot" /> Live board
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-inksoft">Upcoming</span>
      </div>
      {status === "loading" || status === "waking" ? (
        <>
          <RowSkeleton />
          <p className="px-5 pb-4 font-mono text-[10px] uppercase tracking-wider text-inksoft">
            {status === "waking" ? "Waking the demo server…" : "Loading the board…"}
          </p>
        </>
      ) : (
      <div key={tick} className="px-2 py-1">
        {rows.length === 0 ? (
          <p className="px-3 py-6 font-mono text-xs text-inksoft">
            {status === "error" ? "Couldn't load the board." : "No upcoming events yet."}
          </p>
        ) : (
          rows.map((ev) => {
            const b = band(ev);
            return (
              <div key={ev.id} className="datarow !border-ink/10 px-3">
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{ev.name}</p>
                  <p className="truncate text-[10px] uppercase tracking-wider text-inksoft">
                    {ev.eventCode} · {ev.seatsAvailable} seats · ₹{ev.ticketPrice}
                  </p>
                </div>
                <Flag tone={b.tone}>{b.label}</Flag>
              </div>
            );
          })
        )}
      </div>
      )}
    </div>
  );
}
