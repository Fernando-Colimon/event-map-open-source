"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock3, ImagePlus, MapPin, Users, X } from "lucide-react";
import EventBanner from "@/components/EventBanner";
import { cancelRsvp, removeEventBanner, rsvpToEvent, uploadEventBanner } from "@/lib/api";
import { prepareBanner } from "@/lib/image";

const formatDate = (value) => new Date(value).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const formatTime = (value) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** Event popup with RSVP, plus banner controls for the creator. Calls onChange with the updated event. */
export default function EventDetails({ event, isOwner, onClose, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isFull = event.capacity !== null && event.attending_count >= event.capacity && !event.is_attending;

  const hasEnded = new Date(event.end_time) < new Date();

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      onChange(await action());
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const toggleRsvp = () =>
    run(async () => {
      if (!event.is_attending) return rsvpToEvent(event.id);
      await cancelRsvp(event.id);
      return { ...event, is_attending: false, attending_count: event.attending_count - 1 };
    });

  function changeBanner(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    run(async () => ({ ...event, ...(await uploadEventBanner(event.id, await prepareBanner(file))) }));
  }

  const resetBanner = () =>
    run(async () => {
      await removeEventBanner(event.id);
      return { ...event, banner_id: null };
    });

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={event.title} className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === "Escape" && onClose()}>
        <div className="relative">
          <EventBanner category={event.category} bannerId={event.banner_id} className="aspect-[5/2]" />
          <button autoFocus aria-label="Close" onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-zinc-800 transition hover:bg-zinc-100"><X size={17} /></button>
          <div className="absolute bottom-4 left-5 flex gap-2 text-xs font-bold text-brand-700">
            <span className="rounded-full bg-white px-2.5 py-1">{event.category}</span>
            <span className="rounded-full bg-white px-2.5 py-1 capitalize">{event.visibility.replace("_", " ")}</span>
          </div>
        </div>

        <div className="p-6">
          {isOwner && (
            <div className="mb-4 flex gap-4 text-sm font-semibold">
              <label className={`inline-flex items-center gap-2 rounded text-brand-700 focus-within:outline-2 ${busy ? "opacity-50" : "cursor-pointer hover:underline"}`}>
                <ImagePlus size={16} />
                {event.banner_id ? "Change image" : "Add your own image"}
                <input type="file" accept="image/*" onChange={changeBanner} disabled={busy} className="sr-only" />
              </label>
              {event.banner_id && <button onClick={resetBanner} disabled={busy} className="text-zinc-500 hover:underline disabled:opacity-50">Use default</button>}
            </div>
          )}

          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">{event.title}</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">{event.description || "No description provided."}</p>

          <div className="mt-5 grid gap-3 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700">
            <div className="flex items-center gap-3"><CalendarDays size={16} className="shrink-0 text-leaf-700" /><span>{formatDate(event.start_time)}</span></div>
            <div className="flex items-center gap-3"><Clock3 size={16} className="shrink-0 text-leaf-700" /><span>{formatTime(event.start_time)} – {formatTime(event.end_time)}</span></div>
            <div className="flex items-center gap-3"><MapPin size={16} className="shrink-0 text-leaf-700" /><span>{event.location_name}</span></div>
            <div className="flex items-center gap-3"><Users size={16} className="shrink-0 text-leaf-700" /><span>{event.attending_count} going{event.capacity ? ` · ${event.capacity} spots` : ""}</span></div>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <div className="mt-5 flex gap-3">
            <button
              onClick={toggleRsvp}
              disabled={busy || isFull || hasEnded}
              className={`flex-1 rounded-xl px-5 py-3 font-bold transition disabled:opacity-50 ${
                event.is_attending ? "border border-leaf-200 bg-leaf-50 text-leaf-800 hover:bg-leaf-100" : "bg-brand-700 text-white hover:bg-brand-800"
              }`}
            >
              {hasEnded ? (event.is_attending ? "You went to this" : "This event has ended") : isFull ? "Event full" : event.is_attending ? "You're going — cancel" : "RSVP — I'm going"}
            </button>
            <Link href="/map" aria-label="Open the map" className="grid w-12 place-items-center rounded-xl bg-leaf-100 text-leaf-700 transition hover:bg-leaf-200"><MapPin size={18} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
