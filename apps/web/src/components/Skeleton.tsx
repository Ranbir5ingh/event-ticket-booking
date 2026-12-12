export function CardSkeleton() {
  return (
    <div className="sticker animate-pulse p-5">
      <div className="mb-4 h-5 w-20 border-2 border-ink/20 bg-paperdeep" />
      <div className="mb-3 h-7 w-3/4 border-2 border-ink/20 bg-paperdeep" />
      <div className="mb-2 h-3 w-1/2 border-2 border-ink/20 bg-paperdeep" />
      <div className="mb-6 h-3 w-2/3 border-2 border-ink/20 bg-paperdeep" />
      <div className="h-11 w-full border-2 border-ink/20 bg-paperdeep" />
    </div>
  );
}
