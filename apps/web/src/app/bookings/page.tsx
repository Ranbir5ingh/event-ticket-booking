"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api, Booking, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { stagger, rise } from "@/components/motion";
import { CardSkeleton } from "@/components/Skeleton";

export default function BookingsPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setBookings(await api.myBookings()); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Failed to load", "error"); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { if (ready && !user) router.push("/login"); else if (ready) load(); }, [ready, user, router, load]);

  const cancel = async (id: string) => {
    try { await api.cancel(id); toast("Booking cancelled, seats returned", "success"); load(); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Cancel failed", "error"); }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-white">My Bookings</h1>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : bookings.length === 0 ? (
        <p className="py-20 text-center text-white/40">No bookings yet.</p>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
          {bookings.filter((b) => b.event).map((b) => {
            const started = new Date(b.event.dateTime).getTime() <= Date.now();
            const active = b.status === "CONFIRMED";
            return (
              <motion.div key={b.id} variants={rise} className="rounded-2xl border border-white/10 bg-ink-soft p-5">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold text-white">{b.event.name}</h3>
                  <span className={"rounded-full px-2.5 py-1 text-xs font-medium " + (active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/50")}>{b.status}</span>
                </div>
                <p className="text-sm text-white/50">{b.event.venue}</p>
                <p className="text-sm text-white/40">{new Date(b.event.dateTime).toLocaleString()}</p>
                <p className="mb-3 text-xs text-white/30">Booked {new Date(b.bookedAt).toLocaleString()}</p>
                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-sm text-white/60">{b.tickets} ticket(s) · <span className="font-semibold text-white">₹{b.totalPrice}</span></span>
                  {active && !started && (
                    <button onClick={() => cancel(b.id)} className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-sm text-rose-300 hover:bg-rose-500/10">Cancel</button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
