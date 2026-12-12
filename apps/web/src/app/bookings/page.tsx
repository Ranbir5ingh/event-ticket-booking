"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { api, Booking, ApiError } from "@/lib/api";
import { useLoader } from "@/lib/useLoader";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { stagger, settle } from "@/components/motion";
import { CardSkeletonGrid, ErrorCard, WakeNotice } from "@/components/Skeleton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Tape } from "@/components/ui";

export default function BookingsPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const reduce = useReducedMotion();
  const [pendingCancel, setPendingCancel] = useState<Booking | null>(null);
  const { data, status, error, reload } = useLoader<Booking[]>(api.myBookings, ready && !!user);
  const bookings = data ?? [];
  const pending = !ready || !user || status === "loading" || status === "waking";

  useEffect(() => { if (ready && !user) router.push("/login"); }, [ready, user, router]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    const id = pendingCancel.id;
    setPendingCancel(null);
    try { await api.cancel(id); toast("Booking cancelled — seats returned", "success"); reload({ silent: true }); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Cancel failed", "error"); }
  };

  return (
    <div className="relative z-10">
      <p className="eyebrow mb-2">/ Your tickets /</p>
      <h1 className="mb-2 font-display text-4xl font-black uppercase tracking-tight text-ink sm:text-5xl">
        My <span className="hl">Bookings</span>
      </h1>
      <p className="mb-8 max-w-lg text-sm text-inksoft">Ticket stubs for everything you have locked in. Cancel before the event starts to free seats.</p>

      <WakeNotice status={status} />
      {pending ? (
        <CardSkeletonGrid count={4} className="sm:grid-cols-2" />
      ) : status === "error" ? (
        <ErrorCard message={error} onRetry={() => reload()} />
      ) : bookings.length === 0 ? (
        <div className="sticker px-6 py-16 text-center">
          <p className="font-display text-2xl font-black">No bookings yet.</p>
          <p className="mt-2 text-sm text-inksoft">Pick something from Events when you are ready.</p>
          <Link href="/" className="btn-go mt-6 !min-h-[44px]">Browse events</Link>
        </div>
      ) : (
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid gap-5 sm:grid-cols-2"
        >
          {bookings.filter((b) => b.event).map((b, i) => {
            const started = new Date(b.event.dateTime).getTime() <= Date.now();
            const active = b.status === "CONFIRMED";
            const tilt = (i % 2 === 0 ? 1 : -1) as 1 | -1;
            const d = new Date(b.event.dateTime);
            return (
              <motion.div key={b.id} variants={settle(tilt)} className="ticket-stub p-5 pl-7">
                {active && <Tape className="-top-2 right-8 rotate-3" sky />}
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-inksoft">{b.event.eventCode}</p>
                    <h3 className="font-display text-xl font-black tracking-tight text-ink">{b.event.name}</h3>
                  </div>
                  <span className={"chip shrink-0 " + (active ? "!bg-lime" : "!bg-paperdeep")}>{b.status}</span>
                </div>
                <div className="mb-4 flex items-end gap-4">
                  <div className="sticker-sm flex min-w-[3.25rem] flex-col items-center px-2 py-1.5">
                    <span className="font-display text-2xl font-black leading-none tabular-nums">{d.getDate()}</span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-inksoft">
                      {d.toLocaleString(undefined, { month: "short" })}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-inksoft">{b.event.venue}</p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-inksoft">
                      {d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-inksoft/70">
                      Booked {new Date(b.bookedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between border-t-2 border-dashed border-ink/20 pt-3">
                  <span className="text-sm text-inksoft">
                    {b.tickets} ticket(s) · <span className="font-black text-ink">₹{b.totalPrice}</span>
                  </span>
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
        body={pendingCancel ? 'Seats for "' + pendingCancel.event.name + '" go back to the pool. You can book again later if anything is left.' : ""}
        confirmLabel="Cancel booking"
        risk
        onConfirm={confirmCancel}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
}
