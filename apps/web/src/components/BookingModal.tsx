"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EventItem, api, ApiError } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { validateTickets } from "@/lib/validation";
import TicketStepper from "./TicketStepper";

type Props = { ev: EventItem | null; onClose: () => void; onBooked: () => void };

export default function BookingModal({ ev, onClose, onBooked }: Props) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const toast = useToast();
  if (!ev) return null;

  // Same rule the API enforces; the server still re-validates every request.
  const error = validateTickets(tickets, ev.seatsAvailable);

  const submit = async () => {
    if (error) return;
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
        <motion.div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={"Book " + ev.name}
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
              <label className="mb-2 block text-sm text-white/60">Tickets <span className="text-white/40">({ev.seatsAvailable} available)</span></label>
              <div className="mb-2"><TicketStepper value={tickets} max={ev.seatsAvailable} onChange={setTickets} invalid={!!error} /></div>
              <p role={error ? "alert" : undefined} className="mb-3 min-h-5 text-sm text-rose-300">{error}</p>
              <div className="mb-5 flex justify-between rounded-xl bg-white/5 px-4 py-3 text-white">
                <span className="text-white/60">Total</span>
                <span className="text-xl font-bold">{error ? "—" : "₹" + ev.ticketPrice * tickets}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm text-white/70 hover:bg-white/10">Cancel</button>
                <button onClick={submit} disabled={busy || !!error} className="flex-1 rounded-xl bg-brand py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60">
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
