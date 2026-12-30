"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, ImagePlus, Share2, Ticket } from "lucide-react";
import CoverPicker from "@/components/CoverPicker";
import EventBanner from "@/components/EventBanner";
import { cancelRsvp, removeEventBanner, rsvpToEvent, uploadEventBanner } from "@/lib/api";
import { downloadCalendarFile } from "@/lib/calendar";
import { coverUrl } from "@/lib/categories";
import { formatDate, formatTime, hasEnded, visibilityLabel } from "@/lib/events";
import { fetchCover, prepareBanner } from "@/lib/image";

function Detail({ label, children, className = "" }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="text-sm text-ink-500">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink-900 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

const roundButton = "grid h-12 w-12 place-items-center rounded-full bg-cobalt-800/60 text-white transition hover:bg-cobalt-800 focus-visible:outline-white";

/** An event as a full-screen ticket, with RSVP, plus image controls for the creator. Calls onChange with the updated event. */
export default function EventDetails({ event, isOwner, onClose, onChange, showMapLink = true }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dialogRef = useRef(null);
  const ended = hasEnded(event);
  const isFull = event.capacity !== null && event.attending_count >= event.capacity && !event.is_attending;

  // The browser's own dialog keeps keyboard focus inside and closes on Escape
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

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

  const join = () => run(() => rsvpToEvent(event.id));
  const leave = () =>
    run(async () => {
      await cancelRsvp(event.id);
      return { ...event, is_attending: false, attending_count: event.attending_count - 1 };
    });

  function changeBanner(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    run(async () => ({ ...event, ...(await uploadEventBanner(event.id, await prepareBanner(file))) }));
  }

  function pickCover(label) {
    // The category's own cover needs no upload
    if (label === event.category) {
      if (event.banner_id) resetBanner();
      return;
    }
    run(async () => ({ ...event, ...(await uploadEventBanner(event.id, await fetchCover(coverUrl(label)))) }));
  }

  const resetBanner = () =>
    run(async () => {
      await removeEventBanner(event.id);
      return { ...event, banner_id: null };
    });

  async function share() {
    const url = `${window.location.origin}/map?event=${event.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNotice("Link copied. Only people allowed to see this event can open it.");
    } catch (err) {
      if (err.name !== "AbortError") setNotice(`Copy this link: ${url}`);
    }
  }

  let label = "I'm going";
  if (ended) label = event.is_attending ? "You went to this" : "This event has ended";
  else if (event.is_attending) label = "You're going";
  else if (isFull) label = "Event full";
  const canJoin = !ended && !isFull && !event.is_attending;
  const StatusIcon = event.is_attending ? Check : Ticket;

  return (
    <dialog ref={dialogRef} aria-label={event.title} onClose={onClose} className="blue-screen h-dvh max-h-none w-screen max-w-none overflow-y-auto text-white">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pb-3 pt-3">
        <div className="flex items-center justify-between">
          <button onClick={onClose} aria-label="Back" className={roundButton}><ChevronLeft size={22} /></button>
          <p className="text-lg font-semibold">Ticket</p>
          <button onClick={share} aria-label="Share" className={roundButton}><Share2 size={19} /></button>
        </div>
        {notice && <p role="status" className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm text-ink-800 [overflow-wrap:anywhere]">{notice}</p>}

        <div className="my-auto py-3">
          <div className="ticket-part rounded-t-[2.25rem] p-2 pb-6">
            <EventBanner category={event.category} bannerId={event.banner_id} className="aspect-[8/5] rounded-[1.75rem]" />
            <h2 className="px-4 pt-5 text-center text-2xl font-bold leading-tight text-ink-900 [overflow-wrap:anywhere]">{event.title}</h2>
            {event.description && <p className="mx-auto mt-2 max-w-xs whitespace-pre-line px-3 text-center leading-6 text-ink-600 [overflow-wrap:anywhere]">{event.description}</p>}
            {isOwner && (
              <details className="mx-3 mt-3 text-sm font-semibold">
                <summary className="mx-auto w-fit cursor-pointer list-none rounded px-2 py-1 text-cobalt-700 hover:underline [&::-webkit-details-marker]:hidden">Change image</summary>
                <CoverPicker value={event.banner_id ? null : event.category} onPick={pickCover} disabled={busy} className="mt-3 grid-cols-4" />
                <label className={`mx-auto mt-3 flex w-fit items-center gap-2 rounded-full bg-ink-100 px-4 py-2.5 text-ink-900 focus-within:outline-2 ${busy ? "opacity-50" : "cursor-pointer hover:bg-ink-200"}`}>
                  <ImagePlus size={16} />Use your own image
                  <input type="file" accept="image/*" onChange={changeBanner} disabled={busy} className="sr-only" />
                </label>
              </details>
            )}
          </div>

          <dl className="ticket-part grid grid-cols-[1fr_auto] gap-x-6 gap-y-4 px-7 py-6">
            <Detail label="Date">{formatDate(event.start_time)}</Detail>
            <Detail label="Time" className="text-right">{formatTime(event.start_time)} – {formatTime(event.end_time)}</Detail>
            <Detail label="Location">{event.location_name}</Detail>
            {showMapLink && !ended && <Link href={`/map?event=${event.id}`} className="self-end text-right font-semibold text-cobalt-700 hover:underline">See map</Link>}
          </dl>

          <dl className="ticket-part grid grid-cols-2 gap-x-6 rounded-b-[2.25rem] px-7 pb-7 pt-6">
            <Detail label="Going">{event.attending_count}{event.capacity ? ` of ${event.capacity}` : ""}</Detail>
            <Detail label="Who can see it" className="text-right">{visibilityLabel(event.visibility)}</Detail>
          </dl>
        </div>

        {error && <p role="alert" className="mb-3 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <div className="flex gap-2">
          <button onClick={() => downloadCalendarFile(event)} aria-label="Save to your calendar" title="Save to your calendar" className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-ink-900 text-white transition hover:bg-ink-700 focus-visible:outline-white"><CalendarPlus size={22} /></button>
          <button onClick={join} disabled={busy || !canJoin} className={`flex h-16 flex-1 items-center gap-4 rounded-full p-1.5 text-lg font-semibold transition focus-visible:outline-white ${canJoin ? "bg-cobalt-800/70 hover:bg-cobalt-800" : event.is_attending ? "bg-lime-300 text-ink-900" : "bg-cobalt-800/40"}`}>
            <span className={`grid h-13 w-13 shrink-0 place-items-center rounded-full ${event.is_attending ? "bg-ink-900 text-lime-300" : "bg-lime-300 text-ink-900"}`}><StatusIcon size={23} /></span>
            {label}
            {canJoin && <span aria-hidden className="ml-auto flex pr-4 opacity-80"><ChevronRight size={19} className="-mr-2.5 opacity-40" /><ChevronRight size={19} className="-mr-2.5 opacity-70" /><ChevronRight size={19} /></span>}
          </button>
        </div>
        {event.is_attending && !ended && <button onClick={leave} disabled={busy} className="mx-auto mt-1 px-4 py-2 font-semibold underline underline-offset-4 focus-visible:outline-white">I can&apos;t make it</button>}
      </div>
    </dialog>
  );
}
