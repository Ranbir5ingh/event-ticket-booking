export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/10 bg-ink-soft p-5">
      <div className="mb-4 h-4 w-20 rounded bg-white/10" />
      <div className="mb-3 h-6 w-3/4 rounded bg-white/10" />
      <div className="mb-2 h-3 w-1/2 rounded bg-white/10" />
      <div className="mb-6 h-3 w-2/3 rounded bg-white/10" />
      <div className="h-10 w-full rounded-xl bg-white/10" />
    </div>
  );
}
