"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api, Booking, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { stagger, rise } from "@/components/motion";
import { CardSkeleton } from "@/components/Skeleton";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function BookingsPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingCancel, setPendingCancel] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setBookings(await api.myBookings()); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Failed to load", "error"); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { if (ready && !user) router.push("/login"); else if (ready) load(); }, [ready, user, router, load]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    const id = pendingCancel.id;
    setPendingCancel(null);
    try { await api.cancel(id); toast("Booking cancelled — seats returned", "success"); load(); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Cancel failed", "error"); }
  };

  return (
    <div>
      <p className="eyebrow mb-2">/ Your tickets /</p>
      <h1 className="mb-8 font-display text-4xl font-black uppercase tracking-tight text-ink">My Bookings</h1>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : bookings.length === 0 ? (
        <div className="sticker py-16 text-center">
          <p className="font-display text-2xl font-black">No bookings yet.</p>
          <p className="mt-2 text-sm text-inksoft">Pick something from Events when you are ready.</p>
        </div>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
          {bookings.filter((b) => b.event).map((b) => {
            const started = new Date(b.event.dateTime).getTime() <= Date.now();
            const active = b.status === "CONFIRMED";
            return (
              <motion.div key={b.id} variants={rise} className="sticker flex flex-col p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-black tracking-tight text-ink">{b.event.name}</h3>
                  <span className={"chip shrink-0 " + (active ? "!bg-lime" : "!bg-paperdeep")}>{b.status}</span>
                </div>
                <p className="text-sm text-inksoft">{b.event.venue}</p>
                <p className="font-mono text-[11px] uppercase tracking-wider text-inksoft">{new Date(b.event.dateTime).toLocaleString()}</p>
                <p className="mb-4 font-mono text-[10px] uppercase tracking-wider text-inksoft/70">Booked {new Date(b.bookedAt).toLocaleString()}</p>
                <div className="mt-auto flex items-center justify-between border-t-2 border-ink/15 pt-3">
                  <span className="text-sm text-inksoft">{b.tickets} ticket(s) · <span className="font-black text-ink">₹{b.totalPrice}</span></span>
                  {active && !started && (
                    <button type="button" onClick={() => setPendingCancel(b)} className="btn-risk !px-3 !py-2">Cancel</button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
      <ConfirmDialog
        open={!!pendingCancel}
        title="Cancel this booking?"
        body={pendingCancel ? `Seats for "${pendingCancel.event.name}" go back to the pool. You can book again later if anything is left.` : ""}
        confirmLabel="Cancel booking"
        risk
        onConfirm={confirmCancel}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
}
