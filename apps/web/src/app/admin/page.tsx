"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { api, EventItem, ApiError } from "@/lib/api";
import { useLoader } from "@/lib/useLoader";
import { CardSkeletonGrid, ErrorCard, WakeNotice } from "@/components/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { stagger, rise } from "@/components/motion";
import ConfirmDialog from "@/components/ConfirmDialog";
import { LabelChip, Tape } from "@/components/ui";

type EventForm = {
  eventCode: string; name: string; venue: string; category: string;
  dateTime: string; ticketPrice: number | string; seatsAvailable: number | string;
};
const empty: EventForm = { eventCode: "", name: "", venue: "", category: "concert", dateTime: "", ticketPrice: 0, seatsAvailable: 0 };

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function AdminPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const reduce = useReducedMotion();
  const [form, setForm] = useState<EventForm>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<EventItem | null>(null);

  const isAdmin = ready && user?.role === "ADMIN";
  const { data, status, error, reload } = useLoader<EventItem[]>(api.listEvents, isAdmin);
  const events = data ?? [];
  const pending = !isAdmin || status === "loading" || status === "waking";
  const load = () => reload({ silent: true });

  useEffect(() => {
    if (ready && (!user || user.role !== "ADMIN")) router.push("/");
  }, [ready, user, router]);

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

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    try { await api.deleteEvent(id); toast("Event deleted", "success"); load(); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Delete failed", "error"); }
  };

  const addSeats = async (id: string) => {
    const n = Number(prompt("How many seats should we add?") || 0);
    if (n <= 0) return;
    try { await api.addSeats(id, n); toast("Seats added", "success"); load(); }
    catch (e) { toast(e instanceof ApiError ? e.message : "Failed", "error"); }
  };

  const field = (k: keyof EventForm, label: string, type = "text") => (
    <div>
      <label htmlFor={"f-" + k} className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-inksoft">{label}</label>
      <input id={"f-" + k} type={type} required value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="field-pill w-full" />
    </div>
  );

  return (
    <div className="relative z-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">/ Organizer desk /</p>
          <h1 className="font-display text-4xl font-black uppercase tracking-tight sm:text-5xl">
            Admin <span className="hl">desk</span>
          </h1>
        </div>
        <LabelChip>{pending ? "Loading…" : events.length + " events"}</LabelChip>
      </div>

      <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
        <form onSubmit={save} className="sticker relative h-fit p-5">
          <Tape className="-top-2 left-8 -rotate-6" />
          <h2 className="mb-4 font-display text-xl font-black uppercase tracking-tight">
            {editing ? "Edit event" : "Create event"}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {field("name", "Name")}{field("eventCode", "Code")}
            {field("venue", "Venue")}{field("category", "Category")}
            {field("dateTime", "Date & time", "datetime-local")}{field("ticketPrice", "Price (₹)", "number")}
            {field("seatsAvailable", "Seats", "number")}
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-go flex-1">{editing ? "Update" : "Create"}</button>
            {editing && <button type="button" onClick={() => { setForm(empty); setEditing(null); }} className="btn-ghost">Cancel</button>}
          </div>
        </form>

        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="space-y-3"
        >
          {pending ? (
            <>
              <WakeNotice status={status} />
              <CardSkeletonGrid count={4} className="grid-cols-1" />
            </>
          ) : status === "error" ? (
            <ErrorCard message={error} onRetry={() => reload()} />
          ) : events.map((ev) => (
            <motion.div key={ev.id} variants={rise} className="sticker-sm flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-display font-black text-ink">
                  {ev.name}{" "}
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-inksoft">({ev.eventCode})</span>
                </p>
                <p className="truncate text-sm text-inksoft">{ev.venue} · {ev.category}</p>
                <p className="font-mono text-[11px] uppercase tracking-wider text-inksoft">
                  {ev.seatsAvailable} seats · ₹{ev.ticketPrice}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => addSeats(ev.id)} className="btn-ghost !px-3 !py-2">+ Seats</button>
                <button type="button" onClick={() => edit(ev)} className="btn-ghost !px-3 !py-2">Edit</button>
                <button type="button" onClick={() => setPendingDelete(ev)} className="btn-risk !px-3 !py-2">Delete</button>
              </div>
            </motion.div>
          ))}
          {status === "ready" && events.length === 0 && (
            <div className="sticker py-12 text-center">
              <p className="font-display text-xl font-black">No events yet</p>
              <p className="mt-1 text-sm text-inksoft">Create the first one on the left.</p>
            </div>
          )}
        </motion.div>
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this event?"
        body={pendingDelete ? '"' + pendingDelete.name + '" will be removed. This cannot be undone.' : ""}
        confirmLabel="Delete event"
        risk
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
