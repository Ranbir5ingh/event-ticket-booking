"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EventItem, api, ApiError } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { validateTickets } from "@/lib/validation";
import TicketStepper from "./TicketStepper";
import { Tape } from "./ui";

type Props = { ev: EventItem | null; onClose: () => void; onBooked: () => void };

export default function BookingModal({ ev, onClose, onBooked }: Props) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const toast = useToast();
  if (!ev) return null;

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
      <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-ink/45 p-4 backdrop-blur-[2px]"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={"Book " + ev.name}
          initial={{ opacity: 0, scale: 0.92, y: 16, rotate: -1 }} animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="sticker relative w-full max-w-md overflow-hidden p-6">
          <Tape className="-top-2 left-1/2 -translate-x-1/2 -rotate-2" pink />
          {done ? (
            <div className="py-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}
                className="mx-auto mb-4 grid h-16 w-16 place-items-center border-2 border-ink bg-lime text-3xl font-black shadow-sticker">✓</motion.div>
              <h3 className="font-display text-2xl font-black text-ink">Booking confirmed!</h3>
              <p className="mt-1 text-sm text-inksoft">{tickets} ticket(s) for {ev.name}</p>
              <p className="mt-3 font-hand text-xl text-hotpink">see you at the door</p>
            </div>
          ) : (
            <>
              <p className="eyebrow mb-2">/ Grab your seats /</p>
              <h3 className="font-display text-2xl font-black tracking-tight text-ink">{ev.name}</h3>
              <p className="mb-1 text-sm text-inksoft">{ev.venue}</p>
              <p className="mb-5 font-mono text-[11px] uppercase tracking-wider text-inksoft">
                {ev.eventCode} · ₹{ev.ticketPrice} each
              </p>
              <label className="mb-2 block font-mono text-[11px] font-bold uppercase tracking-wider text-inksoft">
                Tickets <span className="text-ink">({ev.seatsAvailable} available)</span>
              </label>
              <div className="mb-2"><TicketStepper value={tickets} max={ev.seatsAvailable} onChange={setTickets} invalid={!!error} /></div>
              <p role={error ? "alert" : undefined} className="mb-3 min-h-5 font-mono text-[11px] font-bold text-risk">{error}</p>
              <div className="mb-5 flex items-center justify-between border-2 border-ink bg-paperdeep px-4 py-3 shadow-sticker-sm">
                <span className="eyebrow !text-inksoft">Total</span>
                <span className="font-display text-2xl font-black">{error ? "—" : "₹" + ev.ticketPrice * tickets}</span>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
                <button type="button" onClick={submit} disabled={busy || !!error} className="btn-go flex-1">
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
