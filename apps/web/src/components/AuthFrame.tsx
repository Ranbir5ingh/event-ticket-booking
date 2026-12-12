"use client";
import Link from "next/link";
import { ReactNode } from "react";
import EventRain from "./EventRain";
import { LabelChip, Flag } from "./ui";

const DEMO_ROWS: [string, string, "low" | "med" | "high"][] = [
  ["COLD-26 · ₹4500 · concert", "OPEN", "low"],
  ["JAZZ-01 · ₹800 · 7 left", "HIGH", "high"],
  ["DEVC-26 · ₹2500 · conference", "MED", "med"],
];

type Props = {
  title: string;
  lede: string;
  eyebrow?: string;
  children: ReactNode;
};

/** Split auth layout — patterned after RTO Shield's AuthFrame. */
export default function AuthFrame({ title, lede, eyebrow = "/ Enter /", children }: Props) {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-8 min-h-[calc(100vh-6rem)]">
      <EventRain columns={6} />
      <div className="relative grid min-h-[calc(100vh-6rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden border-r-2 border-ink/15 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-10">
          <Link href="/" className="relative flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center border-2 border-ink bg-lime font-mono text-xs font-black">EH</span>
            <span className="font-display text-sm font-extrabold uppercase tracking-[0.08em]">EventHub</span>
          </Link>
          <div className="relative max-w-md">
            <p className="eyebrow">/ Before the doors open /</p>
            <p className="statement mt-6 text-[clamp(1.8rem,3vw,2.6rem)]">
              Browse the board.<br />
              Lock your seats.<br />
              Walk in with a <span className="text-hotpink">stub</span>.
            </p>
            <div className="mt-10 border-t-2 border-ink/15">
              {DEMO_ROWS.map(([id, flag, tone]) => (
                <div key={id} className="datarow">
                  <span className="text-ink/70">{id}</span>
                  <Flag tone={tone}>{flag}</Flag>
                </div>
              ))}
            </div>
          </div>
          <div className="relative flex flex-wrap gap-3">
            <LabelChip>Free to join</LabelChip>
            <LabelChip>Cancel anytime</LabelChip>
          </div>
        </aside>

        <div className="relative flex flex-col justify-center px-5 py-10 sm:px-12">
          <Link href="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-8 w-8 place-items-center border-2 border-ink bg-lime font-mono text-xs font-black">EH</span>
            <span className="font-display text-sm font-extrabold uppercase tracking-[0.08em]">EventHub</span>
          </Link>
          <div className="mx-auto w-full max-w-md">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="statement mt-4 text-[clamp(2.1rem,8vw,3rem)]">{title}</h1>
            <p className="mt-4 leading-7 text-inksoft">{lede}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
