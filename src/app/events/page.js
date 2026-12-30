"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import CategoryChips from "@/components/CategoryChips";
import EventCard from "@/components/EventCard";
import EventDetails from "@/components/EventDetails";
import { useAuth } from "@/hooks/useAuth";
import { deleteEvent, getEvents } from "@/lib/api";
import { groupByWhen, hasEnded } from "@/lib/events";

export default function EventsPage() {
  useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    async function loadEvents() {
      try {
        const loaded = await getEvents();
        setEvents(loaded.filter((event) => !hasEnded(event)).sort((a, b) => new Date(a.start_time) - new Date(b.start_time)));
        setCurrentUserId(Number(localStorage.getItem("currentUserId")));
      } catch {
        setError("Events couldn't be loaded. Refresh to try again.");
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  async function handleDelete(event) {
    if (!confirm(`Delete "${event.title}"? This can't be undone.`)) return;
    setDeletingId(event.id);
    setError("");
    try {
      await deleteEvent(event.id);
      setEvents((list) => list.filter(({ id }) => id !== event.id));
    } catch {
      setError(`"${event.title}" couldn't be deleted. Try again.`);
    } finally {
      setDeletingId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = events.filter(
    (event) =>
      (category === "All" || event.category === category) &&
      (event.title.toLowerCase().includes(query) || event.location_name.toLowerCase().includes(query))
  );
  const openEvent = events.find(({ id }) => id === openId);

  // The next event leads the page, unless you're looking for something specific
  const browsing = !query && category === "All" && filtered.length > 2;
  const featured = browsing ? filtered[0] : null;
  const groups = groupByWhen(browsing ? filtered.slice(1) : filtered);

  const cardProps = (event) => ({
    event,
    status: event.is_attending ? "You're going" : null,
    onOpen: () => setOpenId(event.id),
    onDelete: event.creator_user_id === currentUserId ? () => handleDelete(event) : undefined,
    deleting: deletingId === event.id,
  });

  return (
    <main className="page">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <h1 className="headline text-4xl font-extrabold text-ink-900 sm:text-6xl">What&apos;s coming up</h1>

      <div className="relative w-full lg:max-w-sm">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input type="search" aria-label="Search events" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events or places" className="field field-icon rounded-full!" />
      </div>
      </div>
      <CategoryChips value={category} onChange={setCategory} className="-mx-1 mt-5" />

      {error && <p role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 font-medium text-red-700">{error}</p>}

      {loading && !error && (
        <div aria-label="Loading events" className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => <div key={item} className="skeleton aspect-[8/5] rounded-3xl" />)}
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="mt-6 rounded-3xl bg-white px-6 py-14 text-center">
          <h2 className="headline text-2xl font-extrabold">No plans yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-ink-500">Be the first to give people somewhere to be.</p>
          <Link href="/create-event" className="btn mt-6 btn-dark">Create an event</Link>
        </div>
      )}

      {!loading && events.length > 0 && filtered.length === 0 && <p className="mt-6 rounded-3xl bg-white p-9 text-center text-ink-500">No events match. Try another category or search.</p>}

      {featured && <div className="mt-7"><EventCard {...cardProps(featured)} featured /></div>}

      {groups.map(({ label, events: list }) => (
        <section key={label} aria-label={label} className="mt-12">
          <h2 className="text-2xl font-extrabold">{label}</h2>
          <div className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((event) => <EventCard key={event.id} {...cardProps(event)} />)}
          </div>
        </section>
      ))}

      {openEvent && (
        <EventDetails
          event={openEvent}
          isOwner={openEvent.creator_user_id === currentUserId}
          onClose={() => setOpenId(null)}
          onChange={(updated) => setEvents((list) => list.map((event) => (event.id === updated.id ? updated : event)))}
        />
      )}
    </main>
  );
}
