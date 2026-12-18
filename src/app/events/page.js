"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getEvents, deleteEvent } from "@/lib/api";
import { CalendarDays, Camera, Clock3, Dumbbell, MapPin, MoreVertical, Music, Palette, Plus, Search, Trash2, TreePine, Users, Utensils, X } from "lucide-react";

const categories = [
  { label: "All",      icon: null },
  { label: "Outdoor",  icon: TreePine },
  { label: "Music",    icon: Music },
  { label: "Food",     icon: Utensils },
  { label: "Sports",   icon: Dumbbell },
  { label: "Art",      icon: Palette },
  { label: "Social",   icon: Users },
  { label: "Photo",    icon: Camera },
];

export default function EventsPage() {
  useAuth();
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventError, setEventError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    async function loadEvents() {
      try {
        setEvents(await getEvents());
      } catch (err) {
        setEventError("Failed to load events");
        console.error(err);
      } finally {
        setLoadingEvents(false);
      }
    }
    loadEvents();
  }, [router]);

  async function handleDelete(eventId) {
    if (!confirm("Are you sure you want to delete this event?")) return;
    setDeletingId(eventId);
    setOpenMenuId(null);
    try {
      await deleteEvent(eventId);
      setEvents(events.filter((e) => e.id !== eventId));
    } catch (err) {
      alert("Failed to delete event");
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = events.filter(
    (event) => event.title.toLowerCase().includes(query) || event.location_name.toLowerCase().includes(query)
  );

  const formatDate = (value) => new Date(value).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  const formatTime = (value) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  return (
    <main className="min-h-screen bg-background px-4 pb-32 pt-9">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between animate-enter">
          <div>
            <p className="text-sm font-bold text-brand-700">Loop events</p>
            <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-zinc-900">What&apos;s happening</h1>
            <p className="mt-2 text-zinc-500">Pick a plan. The hard part is deciding which one.</p>
          </div>

          <Link href="/create-event" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 font-bold text-white transition hover:bg-brand-800">
            <Plus size={18} />
            Create event
          </Link>
        </div>

        <div className="mb-7 inline-flex rounded-xl border border-zinc-200 bg-white p-1">
          <span className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Events</span>
          <Link href="/friends" className="rounded-lg px-4 py-2 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900">Friends</Link>
          <Link href="/invites" className="rounded-lg px-4 py-2 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900">Invites</Link>
        </div>

        <div className="relative mb-4">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input type="search" aria-label="Search events" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events or places" className="field field-icon" />
        </div>

        <div className="mb-7 flex gap-2 overflow-x-auto pb-1">
          {categories.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => setActiveCategory(label)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                activeCategory === label ? "border-leaf-700 bg-leaf-700 text-white" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
              }`}
            >
              {Icon && <Icon size={15} />}
              {label}
            </button>
          ))}
        </div>

        {loadingEvents && (
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="skeleton h-5 w-24 rounded-full" />
                <div className="skeleton mt-5 h-7 w-2/3 rounded-lg" />
                <div className="skeleton mt-3 h-4 w-full rounded-lg" />
                <div className="skeleton mt-2 h-4 w-4/5 rounded-lg" />
                <div className="skeleton mt-6 h-16 w-full rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {eventError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{eventError}</div>}

        {!loadingEvents && !eventError && events.length === 0 && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-brand-100 text-brand-700"><CalendarDays /></div>
            <h2 className="mt-5 text-xl font-bold text-zinc-900">Nothing here yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-zinc-500">Create the first event and give people somewhere to be.</p>
          </div>
        )}

        {!loadingEvents && !eventError && events.length > 0 && filtered.length === 0 && (
          <p className="rounded-2xl border border-zinc-200 bg-white p-9 text-center text-zinc-500">No events match your search.</p>
        )}

        {!loadingEvents && !eventError && filtered.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((event, index) => (
              <article key={event.id} className="card-lift relative rounded-2xl border border-zinc-200 bg-white p-6 animate-enter" style={{ animationDelay: `${Math.min(index * 45, 260)}ms` }}>
                <div className="absolute right-5 top-5 z-10">
                  <button aria-label="Event options" onClick={() => setOpenMenuId(openMenuId === event.id ? null : event.id)} className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800">
                    <MoreVertical size={18} />
                  </button>
                  {openMenuId === event.id && (
                    <div className="absolute right-0 z-20 mt-1 w-36 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl">
                      <button onClick={() => handleDelete(event.id)} disabled={deletingId === event.id} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
                        <Trash2 size={14} />
                        {deletingId === event.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="mb-5 flex items-start gap-4 pr-10">
                  <div className="rounded-xl bg-brand-100 px-3 py-2 text-center text-brand-700">
                    <div className="text-[10px] font-black uppercase">{new Date(event.start_time).toLocaleDateString([], { month: "short" })}</div>
                    <div className="text-2xl font-black leading-none">{new Date(event.start_time).getDate()}</div>
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-bold capitalize text-zinc-600">{event.visibility.replace("_", " ")}</span>
                    <h2 className="mt-2 text-xl font-bold leading-tight text-zinc-900"><button onClick={() => setSelectedEvent(event)} className="text-left after:absolute after:inset-0 after:rounded-2xl">{event.title}</button></h2>
                  </div>
                </div>

                <p className="line-clamp-2 min-h-12 text-sm leading-6 text-zinc-500">{event.description || "No description provided."}</p>

                <div className="mt-5 grid gap-3 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700">
                  <div className="flex items-center gap-3"><CalendarDays size={16} className="shrink-0 text-leaf-700" /><span>{formatDate(event.start_time)}</span></div>
                  <div className="flex items-center gap-3"><Clock3 size={16} className="shrink-0 text-leaf-700" /><span>{formatTime(event.start_time)} – {formatTime(event.end_time)}</span></div>
                  <div className="flex items-center gap-3"><MapPin size={16} className="shrink-0 text-leaf-700" /><span className="truncate">{event.location_name}</span></div>
                  {event.capacity && <div className="flex items-center gap-3"><Users size={16} className="shrink-0 text-leaf-700" /><span>Up to {event.capacity} people</span></div>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedEvent && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => setSelectedEvent(null)}>
          <div role="dialog" aria-modal="true" aria-label={selectedEvent.title} className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="brand-gradient relative h-28">
              <button autoFocus aria-label="Close" onClick={() => setSelectedEvent(null)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-zinc-800 transition hover:bg-zinc-100"><X size={17} /></button>
              <span className="absolute bottom-4 left-5 rounded-full bg-white px-2.5 py-1 text-xs font-bold capitalize text-brand-700">{selectedEvent.visibility.replace("_", " ")}</span>
            </div>

            <div className="p-6">
              <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">{selectedEvent.title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{selectedEvent.description || "No description provided."}</p>

              <div className="mt-5 grid gap-3 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700">
                <div className="flex items-center gap-3"><CalendarDays size={16} className="shrink-0 text-leaf-700" /><span>{formatDate(selectedEvent.start_time)}</span></div>
                <div className="flex items-center gap-3"><Clock3 size={16} className="shrink-0 text-leaf-700" /><span>{formatTime(selectedEvent.start_time)} – {formatTime(selectedEvent.end_time)}</span></div>
                <div className="flex items-center gap-3"><MapPin size={16} className="shrink-0 text-leaf-700" /><span>{selectedEvent.location_name}</span></div>
                <div className="flex items-center gap-3"><Users size={16} className="shrink-0 text-leaf-700" /><span>{selectedEvent.capacity ? `Up to ${selectedEvent.capacity} people` : "Unlimited capacity"}</span></div>
              </div>

              <p className="mt-4 text-sm text-zinc-500"><span className="text-lg font-extrabold text-zinc-900">0</span> attending</p>

              <div className="mt-4 flex gap-3">
                <button className="flex-1 rounded-xl bg-brand-700 px-5 py-3 font-bold text-white transition hover:bg-brand-800">RSVP — I&apos;m going</button>
                <Link href="/map" aria-label="Open the map" className="grid w-12 place-items-center rounded-xl bg-leaf-100 text-leaf-700 transition hover:bg-leaf-200"><MapPin size={18} /></Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
