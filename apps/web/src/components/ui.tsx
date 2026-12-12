"use client";
import { ReactNode } from "react";

/** Jagged pink starburst sticker — same geometry as RTO Shield's Landing Starburst. */
export function Starburst({ className = "", children }: { className?: string; children: ReactNode }) {
  const pts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 49 : 39;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="burst-wiggle h-full w-full">
        <polygon points={pts} fill="#FF4D8D" stroke="#1B1712" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
      <div className="absolute inset-0 grid place-items-center p-[22%] text-center">{children}</div>
    </div>
  );
}

export function Tape({ className = "", pink, sky }: { className?: string; pink?: boolean; sky?: boolean }) {
  return <span className={`tape ${pink ? "tape-pink" : ""} ${sky ? "tape-sky" : ""} ${className}`} aria-hidden="true" />;
}

export function LabelChip({ children }: { children: ReactNode }) {
  return <span className="label-chip">{children}</span>;
}

export function DoodleStar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <path d="M20 2 L23 15 L36 15 L25 23 L29 36 L20 28 L11 36 L15 23 L4 15 L17 15 Z"
        fill="#FFD02F" stroke="#1B1712" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function DoodleArrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden="true" fill="none">
      <path d="M8 40 C 40 8, 70 8, 100 28" stroke="#1B1712" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M88 18 L100 28 L86 36" stroke="#1B1712" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Flag({ tone, children }: { tone: "low" | "high" | "med"; children: ReactNode }) {
  const cls = tone === "low" ? "flag-low" : tone === "high" ? "flag-high" : "flag-med";
  return <span className={`flag ${cls}`}>{children}</span>;
}
