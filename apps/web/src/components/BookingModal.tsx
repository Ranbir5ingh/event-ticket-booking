"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EventItem, api, ApiError } from "@/lib/api";
import { useToast } from "@/context/ToastContext";

export default function BookingModal({ ev, onClose, onBooked }: { ev: EventItem | null; onClose: () => void; onBooked: () => void }) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const toast = useToast();
  if (!ev) return null;
  const max = ev.seatsAvailable;
  const submit = async () => {
    setBusy(true);
    try {
      await api.book(ev.id, tickets);
      setDone(true);
      setTimeout(() => { onBooked(); onClose(); setDone(false); setTickets(1); }, 1400);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Booking failed", "error");
    } finally { setBusy(false); }
  };
  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true"
          initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }} transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="w-full max-w-md rounded-2xl border border-white/10 bg-ink-soft p-6 shadow-glow">
          {done ? (
            <div className="py-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-3xl">✓</motion.div>
              <h3 className="text-lg font-semibold text-white">Booking confirmed!</h3>
              <p className="text-sm text-white/50">{tickets} ticket(s) for {ev.name}</p>
            </div>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-white">{ev.name}</h3>
              <p className="mb-5 text-sm text-white/50">{ev.venue}</p>
              <label className="mb-2 block text-sm text-white/60">Tickets</label>
              <div className="mb-5 flex items-center gap-3">
                <button onClick={() => setTickets((t) => Math.max(1, t - 1))} className="h-10 w-10 rounded-lg border border-white/15 text-white hover:bg-white/10">−</button>
                <motion.span key={tickets} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="w-12 text-center text-xl font-bold text-white">{tickets}</motion.span>
                <button onClick={() => setTickets((t) => Math.min(max, t + 1))} className="h-10 w-10 rounded-lg border border-white/15 text-white hover:bg-white/10">+</button>
                <span className="ml-auto text-sm text-white/50">{max} available</span>
              </div>
              <div className="mb-5 flex justify-between rounded-xl bg-white/5 px-4 py-3 text-white">
                <span className="text-white/60">Total</span><span className="text-xl font-bold">₹{ev.price * tickets}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm text-white/70 hover:bg-white/10">Cancel</button>
                <button onClick={submit} disabled={busy} className="flex-1 rounded-xl bg-brand py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60">
                  {busy ? "Booking…" : "Confirm booking"}
                </button>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
