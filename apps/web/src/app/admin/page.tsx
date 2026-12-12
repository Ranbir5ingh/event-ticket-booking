"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api, EventItem, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { stagger, rise } from "@/components/motion";

type EventForm = {
  eventCode: string; name: string; venue: string; category: string;
  dateTime: string; ticketPrice: number | string; seatsAvailable: number | string;
};
const empty: EventForm = { eventCode: "", name: "", venue: "", category: "concert", dateTime: "", ticketPrice: 0, seatsAvailable: 0 };

/** ISO timestamp -> value for <input type="datetime-local"> in the viewer's timezone. */
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function AdminPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventForm>(empty);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setEvents(await api.listEvents()); } catch { /* the list simply stays empty */ }
  }, []);

  useEffect(() => {
    if (ready && (!user || user.role !== "ADMIN")) router.push("/");
    else if (ready) load();
  }, [ready, user, router, load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
        dateTime: new Date(form.dateTime).toISOString(),
      };
      if (editing) { await api.updateEvent(editing, payload); toast("Event updated", "success"); }
      else { await api.createEvent(payload); toast("Event created", "success"); }
      setForm(empty); setEditing(null); load();
    } catch (err) { toast(err instanceof ApiError ? err.message : "Save failed", "error"); }
  };

  const edit = (ev: EventItem) => {
    setEditing(ev.id);
    setForm({
      eventCode: ev.eventCode, name: ev.name, venue: ev.venue, category: ev.category,
      ticketPrice: ev.ticketPrice, seatsAvailable: ev.seatsAvailable, dateTime: toLocalInput(ev.dateTime),
    });
  };
  const del = async (id: string) => {
    try { await api.deleteEvent(id); toast("Event deleted", "success"); load(); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Delete failed", "error"); }
  };
  const addSeats = async (id: string) => {
    const n = Number(prompt("Seats to add?") || 0);
    if (n <= 0) return;
    try { await api.addSeats(id, n); toast("Seats added", "success"); load(); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Failed", "error"); }
  };

  const field = (k: keyof EventForm, label: string, type = "text") => (
    <div>
      <label htmlFor={"f-" + k} className="mb-1 block text-xs text-white/50">{label}</label>
      <input id={"f-" + k} type={type} required value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        className="w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-white outline-none focus:border-brand" />
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form onSubmit={save} className="h-fit rounded-2xl border border-white/10 bg-ink-soft p-5">
        <h2 className="mb-4 font-semibold text-white">{editing ? "Edit event" : "Create event"}</h2>
        <div className="grid grid-cols-2 gap-3">
          {field("name", "Name")}{field("eventCode", "Code")}
          {field("venue", "Venue")}{field("category", "Category")}
          {field("dateTime", "Date & time", "datetime-local")}{field("ticketPrice", "Price (₹)", "number")}
          {field("seatsAvailable", "Seats", "number")}
        </div>
        <div className="mt-4 flex gap-2">
          <button className="flex-1 rounded-lg bg-brand py-2 text-sm font-medium text-white hover:bg-brand-600">{editing ? "Update" : "Create"}</button>
          {editing && <button type="button" onClick={() => { setForm(empty); setEditing(null); }} className="rounded-lg border border-white/15 px-3 text-sm text-white/70">Cancel</button>}
        </div>
      </form>
      <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
        {events.map((ev) => (
          <motion.div key={ev.id} variants={rise} className="flex items-center justify-between rounded-xl border border-white/10 bg-ink-soft p-4">
            <div>
              <p className="font-medium text-white">{ev.name} <span className="text-xs text-white/40">({ev.eventCode})</span></p>
              <p className="text-sm text-white/50">{ev.seatsAvailable} seats · ₹{ev.ticketPrice}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => addSeats(ev.id)} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10">+ Seats</button>
              <button onClick={() => edit(ev)} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10">Edit</button>
              <button onClick={() => del(ev.id)} className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/10">Delete</button>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
