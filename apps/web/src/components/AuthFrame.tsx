"use client";
import { ReactNode } from "react";
import EventRain from "./EventRain";
import { LabelChip } from "./ui";

type Props = {
  title: string;
  lede: string;
  eyebrow?: string;
  children: ReactNode;
};

/**
 * Split auth layout, patterned after RTO Shield's AuthFrame.
 * Branding lives in the top bar only — this frame deliberately has no logo of its own.
 */
export default function AuthFrame({ title, lede, eyebrow = "/ Enter /", children }: Props) {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] -mt-6 min-h-[calc(100vh-5rem)] w-screen">
      <EventRain columns={6} />
      <div className="relative grid min-h-[calc(100vh-5rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden flex-col justify-center gap-10 border-r-2 border-ink/15 lg:flex lg:px-12 lg:py-10">
          <div className="max-w-md">
            <p className="eyebrow">/ Before the doors open /</p>
            <p className="statement mt-6 text-[clamp(1.8rem,3vw,2.6rem)]">
              Browse the board.<br />
              Lock your seats.<br />
              Walk in with a <span className="text-hotpink">stub</span>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LabelChip>Free to join</LabelChip>
            <LabelChip>Cancel anytime</LabelChip>
          </div>
        </aside>

        <div className="relative flex flex-col justify-center px-5 py-10 sm:px-12">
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
