"use client";
import { useMemo } from "react";

/** Faint mono background field — patterned after RTO Shield's OrderRain. */
const TOKENS = [
  "SUNB-02 · ₹2499 · concert · Mumbai",
  "JAZZ-01 · ₹800 · Piano Man · LOW",
  "DEVC-05 · ₹2500 · conference",
  "TDDW-14 · Incubyte HQ · workshop",
  "IPLF-07 · ₹3000 · sports",
  "HOOP-08 · SOLD OUT",
  "HAML-11 · theatre · Mumbai",
  "IMPR-12 · ₹450 · ONLY 3 LEFT",
  "BOOK · CONFIRM · CANCEL",
  "SEATS · EVENTCODE · VENUE",
  "MRTH-09 · ₹900 · Marine Drive",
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
