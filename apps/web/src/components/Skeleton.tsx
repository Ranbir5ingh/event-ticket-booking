import { LoadStatus } from "@/lib/useLoader";

export function CardSkeleton() {
  return (
    <div className="sticker animate-pulse p-5" aria-hidden="true">
      <div className="mb-4 h-5 w-20 border-2 border-ink/20 bg-paperdeep" />
      <div className="mb-3 h-7 w-3/4 border-2 border-ink/20 bg-paperdeep" />
      <div className="mb-2 h-3 w-1/2 border-2 border-ink/20 bg-paperdeep" />
      <div className="mb-6 h-3 w-2/3 border-2 border-ink/20 bg-paperdeep" />
      <div className="h-11 w-full border-2 border-ink/20 bg-paperdeep" />
    </div>
  );
}

export function CardSkeletonGrid({ count = 6, className = "sm:grid-cols-2 lg:grid-cols-3" }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={"grid gap-5 " + className}>
      {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}

export function RowSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="animate-pulse px-2 py-1" aria-hidden="true" data-testid="board-skeleton">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="datarow !border-ink/10 px-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-3/4 border-2 border-ink/15 bg-paperdeep" />
            <div className="h-2.5 w-1/2 border-2 border-ink/15 bg-paperdeep" />
          </div>
          <div className="h-5 w-12 border-2 border-ink/15 bg-paperdeep" />
        </div>
      ))}
    </div>
  );
}

/** Shown while a sleeping free-tier API is still being retried. */
export function WakeNotice({ status }: { status: LoadStatus }) {
  if (status !== "waking") return null;
  return (
    <p role="status" className="mb-5 flex items-center gap-3 border-2 border-dashed border-ink/30 bg-paperdeep px-4 py-3 text-sm text-inksoft">
      <span className="live-dot shrink-0" aria-hidden="true" />
      <span>
        <strong className="font-bold text-ink">Waking up the free demo server.</strong> The first load can take up to a minute — retrying automatically.
      </span>
    </p>
  );
}

export function ErrorCard({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div role="alert" className="sticker px-6 py-14 text-center">
      <p className="font-display text-2xl font-black">Couldn&apos;t load this right now.</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-inksoft">{message ?? "The server didn't answer."}</p>
      <button type="button" onClick={onRetry} className="btn-go mt-6 !min-h-[44px]">Try again</button>
    </div>
  );
}
