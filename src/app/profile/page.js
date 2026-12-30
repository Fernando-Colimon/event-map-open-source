"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getAttendingEvents, getUser, getUserEvents, getFriends, updateMyName } from "@/lib/api";
import EventCard from "@/components/EventCard";
import EventDetails from "@/components/EventDetails";
import { hasEnded } from "@/lib/events";
import { LogOut, Pencil } from "lucide-react";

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
  const [newName, setNewName] = useState(null); // null: not editing
  const [nameError, setNameError] = useState("");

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

  async function handleRename(e) {
    e.preventDefault();
    setNameError("");
    try {
      setUser(await updateMyName(newName));
      setNewName(null);
    } catch (err) {
      setNameError(err.message);
    }
  }

  function statusLabel(event) {
    if (activeTab === "created") return hasEnded(event) ? "Ended" : null;
    return hasEnded(event) ? "You went" : "You're going";
  }

  const tabs = [
    { id: "created", label: "Created", events: created, empty: "You haven't created any events yet.", href: "/create-event", action: "Create one" },
    { id: "attending", label: "Attending", events: attending, empty: "You haven't said yes to anything yet.", href: "/events", action: "Find an event" },
  ];
  const shownTab = tabs.find(({ id }) => id === activeTab);

  if (loading) return <main className="flex min-h-screen items-center justify-center text-ink-500">Loading your profile…</main>;
  if (error) return <main role="alert" className="flex min-h-screen items-center justify-center px-4 text-red-700">{error}</main>;

  return (
    <main className="page">
      <section className="flex flex-col gap-6 blue-screen rounded-[2rem] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <span aria-hidden className="wide grid h-28 w-22 shrink-0 place-items-center rounded-full bg-lime-300 text-4xl font-extrabold text-ink-900">{user.name[0].toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          {newName === null ? (
            <div className="flex items-center gap-2">
              <h1 className="truncate text-3xl font-extrabold">{user.name}</h1>
              <button onClick={() => setNewName(user.name)} aria-label="Change your name" className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-cobalt-800 focus-visible:outline-white"><Pencil size={17} /></button>
            </div>
          ) : (
            <form onSubmit={handleRename} className="flex flex-wrap gap-2">
              <input autoFocus aria-label="Your name" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={40} required className="field max-w-60" />
              <button type="submit" className="rounded-full bg-lime-300 px-5 py-2.5 font-bold text-ink-900">Save</button>
              <button type="button" onClick={() => setNewName(null)} className="px-3 font-semibold">Cancel</button>
            </form>
          )}
          {nameError && <p role="alert" className="mt-2 text-sm">{nameError}</p>}
          <p className="mt-1 truncate text-white">{user.email} (only you see this)</p>
          <p className="mt-3 flex gap-5 font-semibold">
            <Link href="/friends" className="hover:underline">{friends.length} {friends.length === 1 ? "friend" : "friends"}</Link>
            <span>{created.length} created</span>
          </p>
        </div>
        <button onClick={handleLogout} className="inline-flex items-center gap-2 self-start rounded-full bg-cobalt-800 px-4 py-2.5 text-sm font-semibold transition hover:bg-ink-900 focus-visible:outline-white"><LogOut size={15} />Log out</button>
      </section>

      <div role="tablist" aria-label="Your events" className="mt-8 inline-flex rounded-full bg-white p-1 shadow-card">
        {tabs.map(({ id, label, events }) => (
          <button key={id} role="tab" aria-selected={activeTab === id} onClick={() => setActiveTab(id)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${activeTab === id ? "bg-ink-900 text-white" : "text-ink-600 hover:text-ink-900"}`}>{label} ({events.length})</button>
        ))}
      </div>

      {shownTab.events.length === 0 ? (
        <p className="mt-5 rounded-3xl bg-white p-9 text-center text-ink-500">{shownTab.empty} <Link href={shownTab.href} className="font-bold text-cobalt-700 hover:underline">{shownTab.action}</Link></p>
      ) : (
        <div className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shownTab.events.map((event) => <EventCard key={event.id} event={event} status={statusLabel(event)} onOpen={() => setSelectedEvent(event)} />)}
        </div>
      )}

      {selectedEvent && <EventDetails event={selectedEvent} isOwner={selectedEvent.creator_user_id === user.id} onClose={() => setSelectedEvent(null)} onChange={handleChange} />}
    </main>
  );
}
