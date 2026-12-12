"use client";

type Props = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  invalid?: boolean;
};

/** Accessible numeric stepper: +/- buttons plus a typeable input. */
export default function TicketStepper({ value, max, onChange, invalid = false }: Props) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label="Decrease tickets" disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className="grid h-11 w-11 place-items-center border-2 border-ink bg-card font-mono text-lg font-black shadow-sticker-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35">
        −
      </button>
      <input type="number" inputMode="numeric" aria-label="Number of tickets" aria-invalid={invalid}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))}
        className={"w-16 border-2 bg-card px-2 py-2 text-center font-display text-xl font-black text-ink outline-none " +
          (invalid ? "border-risk" : "border-ink")} />
      <button type="button" aria-label="Increase tickets" disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="grid h-11 w-11 place-items-center border-2 border-ink bg-card font-mono text-lg font-black shadow-sticker-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35">
        +
      </button>
    </div>
  );
}
