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
        className="h-10 w-10 rounded-lg border border-white/15 text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40">
        −
      </button>
      <input type="number" inputMode="numeric" aria-label="Number of tickets" aria-invalid={invalid}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))}
        className={"w-16 rounded-lg border bg-ink px-2 py-2 text-center text-lg font-bold text-white outline-none focus:border-brand " + (invalid ? "border-rose-500" : "border-white/15")} />
      <button type="button" aria-label="Increase tickets" disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="h-10 w-10 rounded-lg border border-white/15 text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40">
        +
      </button>
    </div>
  );
}
