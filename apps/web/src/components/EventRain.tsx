"use client";
import { useMemo } from "react";

/** Faint mono background field — patterned after RTO Shield's OrderRain. */
const TOKENS = [
  "COLD-26 · ₹4500 · concert · 240 seats",
  "JAZZ-01 · ₹800 · Piano Man · LOW",
  "DEVC-26 · ₹2500 · conference",
  "TDD-WS · Incubyte HQ · 35 left",
  "IPL-FIN · ₹3000 · sports",
  "HOOP-3 · SOLD OUT",
  "HAML-01 · theatre · Mumbai",
  "IMPR-07 · ₹450 · ONLY 7 LEFT",
  "BOOK · CONFIRM · CANCEL",
  "SEATS · EVENTCODE · VENUE",
  "₹1200 · workshop · Ahmedabad",
  "LIVE · UPCOMING · BOOKED",
];

export default function EventRain({ columns = 8 }: { columns?: number }) {
  const cols = useMemo(() => {
    const out: string[][] = [];
    for (let c = 0; c < columns; c++) {
      const col: string[] = [];
      for (let r = 0; r < 14; r++) col.push(TOKENS[(c * 7 + r * 3) % TOKENS.length]);
      out.push(col);
    }
    return out;
  }, [columns]);

  return (
    <div className="event-rain" aria-hidden="true">
      <div className="event-rain-inner">
        {cols.map((col, i) => (
          <div key={i} className="event-rain-col">
            {/* doubled for seamless raindrift loop */}
            {[...col, ...col].map((t, j) => <span key={j}>{t}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}
