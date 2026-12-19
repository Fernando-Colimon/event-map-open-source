"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getAttendingEvents, getUser, getUserEvents, getFriends } from "@/lib/api";
import EventBanner from "@/components/EventBanner";
import EventDetails from "@/components/EventDetails";
import { CalendarDays, LogOut, Users } from "lucide-react";

export default function ProfilePage() {
  useAuth();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [created, setCreated] = useState([]);
  const [attending, setAttending] = useState([]);
  const [activeTab, setActiveTab] = useState("created");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("currentUserId");
    if (!userId) {
      router.push("/login");
      return;
    }
    async function loadProfile() {
      try {
        const [userData, createdData, attendingData, friendsData] = await Promise.all([getUser(userId), getUserEvents(userId), getAttendingEvents(), getFriends(userId)]);
        setUser(userData);
        setCreated(createdData);
        setAttending(attendingData);
        setFriends(friendsData);
      } catch (err) {
        setError(err.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [router]);

  function handleChange(updated) {
    const replace = (list) => list.map((event) => (event.id === updated.id ? updated : event));
    setCreated(replace);
    setAttending((list) => {
      if (!updated.is_attending) return list.filter((event) => event.id !== updated.id);
      return list.some((event) => event.id === updated.id) ? replace(list) : [updated, ...list];
    });
    setSelectedEvent((current) => (current?.id === updated.id ? updated : current));
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUserId");
    document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
    router.push("/login");
  }

  function formatUsername(email) {
    return email?.split("@")[0] ?? "user";
  }

  function formatEventTime(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${startDate.toLocaleDateString()} · ${startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} – ${endDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }

  function statusLabel(event) {
    if (activeTab === "created") return event.visibility.replace("_", " ");
    return new Date(event.end_time) < new Date() ? "Attended" : "Going";
  }

  const tabs = [
    { id: "created", label: "Created", events: created, empty: "You haven't created any events yet.", href: "/create-event", action: "Create one" },
    { id: "attending", label: "Attending", events: attending, empty: "You haven't RSVP'd to anything yet.", href: "/events", action: "Find an event" },
  ];
  const shownTab = tabs.find(({ id }) => id === activeTab);

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-background text-zinc-500">Loading profile...</main>;
  if (error) return <main className="flex min-h-screen items-center justify-center bg-background text-red-700">{error}</main>;

  return (
    <main className="min-h-screen bg-background px-4 pb-32 pt-9">
      <div className="mx-auto w-full max-w-4xl">
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <div className="h-24 brand-gradient" />
          <div className="flex flex-col gap-6 px-6 pb-6 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="-mt-12 grid h-20 w-20 shrink-0 place-items-center rounded-2xl border-4 border-white bg-brand-700 text-3xl font-black text-white">
                {formatUsername(user?.email)?.[0]?.toUpperCase()}
              </div>
              <div className="pb-1">
                <p className="text-xs font-bold text-brand-700">Loop profile</p>
                <h1 className="text-2xl font-extrabold text-zinc-900">{formatUsername(user?.email)}</h1>
                <p className="text-sm text-zinc-500">{user?.email}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="rounded-xl bg-zinc-100 px-5 py-3 text-center"><Users size={17} className="mx-auto mb-1 text-brand-700" /><p className="text-xl font-black text-zinc-900">{friends.length}</p><p className="text-xs text-zinc-500">Friends</p></div>
              <div className="rounded-xl bg-zinc-100 px-5 py-3 text-center"><CalendarDays size={17} className="mx-auto mb-1 text-brand-700" /><p className="text-xl font-black text-zinc-900">{created.length}</p><p className="text-xs text-zinc-500">Created</p></div>
            </div>
          </div>

          <div className="border-t border-zinc-200 px-6 py-4">
            <button onClick={handleLogout} className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 transition hover:text-red-600"><LogOut size={15} />Log out</button>
          </div>
        </div>

        <section className="mt-8">
          <div role="tablist" aria-label="Your events" className="inline-flex rounded-xl border border-zinc-200 bg-white p-1">
            {tabs.map(({ id, label, events }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === id ? "bg-brand-700 text-white" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                {label} ({events.length})
              </button>
            ))}
          </div>

          {shownTab.events.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
              {shownTab.empty}{" "}
              <Link href={shownTab.href} className="font-semibold text-brand-700 hover:underline">{shownTab.action}</Link>
            </div>
          ) : (
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {shownTab.events.map((event) => (
                <li key={event.id} className="card-lift relative overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                  <EventBanner category={event.category} bannerId={event.banner_id} className="h-24" />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-zinc-900"><button onClick={() => setSelectedEvent(event)} className="text-left after:absolute after:inset-0">{event.title}</button></h3>
                        <p className="mt-1 text-sm text-zinc-500">{event.location_name}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-bold capitalize text-zinc-600">{statusLabel(event)}</span>
                    </div>
                    <p className="mt-4 text-xs font-medium text-zinc-500">{formatEventTime(event.start_time, event.end_time)} · {event.attending_count} going</p>
                    {event.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-500">{event.description}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {selectedEvent && (
        <EventDetails
          event={selectedEvent}
          isOwner={selectedEvent.creator_user_id === user.id}
          onClose={() => setSelectedEvent(null)}
          onChange={handleChange}
        />
      )}
    </main>
  );
}
