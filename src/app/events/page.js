"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getEvents, deleteEvent } from "@/lib/api";
import { MoreVertical, Trash2, MapPin, Clock, Search, Plus, Users, Music, Utensils, Dumbbell, Palette, TreePine, Camera } from "lucide-react";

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

const gradients = [
  "from-[#FF6B35] to-[#F7931E]",
  "from-[#2ECC71] to-[#27AE60]",
  "from-[#3498DB] to-[#2980B9]",
  "from-[#9B59B6] to-[#8E44AD]",
  "from-[#E74C3C] to-[#C0392B]",
  "from-[#F39C12] to-[#D68910]",
  "from-[#1ABC9C] to-[#17A589]",
];

export default function EventsPage() {
  useAuth();
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    async function load() {
      try {
        const data = await getEvents();
        setEvents(data);
        setFiltered(data);
      } catch (err) {
        setError("Failed to load events");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    let result = events;
    if (search) {
      result = result.filter(e =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.location_name.toLowerCase().includes(search.toLowerCase())
      );
    }
    setFiltered(result);
  }, [search, events]);

  async function handleDelete(eventId) {
    if (!confirm("Are you sure you want to delete this event?")) return;
    setDeletingId(eventId);
    setOpenMenuId(null);
    try {
      await deleteEvent(eventId);
      setEvents(events.filter(e => e.id !== eventId));
    } catch {
      alert("Failed to delete event");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF8F4] pb-24">

      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-[#FFF8F4] border-b border-orange-50 px-4 pt-5 pb-3">

        {/* Header row */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Events</h1>
            <p className="text-xs text-gray-400">{filtered.length} events near you</p>
          </div>
          <Link
            href="/create-event"
            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#FF6B35] to-[#F7931E] text-white text-xs font-medium px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            <Plus size={14} /> Create
          </Link>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search events, places..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-100 text-sm text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent shadow-sm"
          />
        </div>

        {/* Category icons */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {categories.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => setActiveCategory(label)}
              className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                activeCategory === label
                  ? "bg-gradient-to-r from-[#FF6B35] to-[#F7931E] text-white shadow-sm"
                  : "bg-white border border-gray-100 text-gray-500"
              }`}
            >
              {Icon && <Icon size={16} />}
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Events list */}
      <div className="px-4 pt-4 space-y-3">

        {loading && (
          <div className="flex flex-col gap-3">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-gray-100" />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm">No events found</p>
            <Link href="/create-event" className="text-[#FF6B35] text-sm font-medium mt-2 inline-block">
              Create the first one →
            </Link>
          </div>
        )}

        {!loading && !error && filtered.map((event, i) => (
          <div
            key={event.id}
            onClick={() => setSelectedEvent(event)}
            className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm flex relative cursor-pointer hover:shadow-md transition-shadow"
          >
            {/* Color strip */}
            <div className={`w-2 flex-shrink-0 bg-gradient-to-b ${gradients[i % gradients.length]}`} />

            {/* Content */}
            <div className="flex-1 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    event.visibility === "public"
                      ? "bg-[#FFF0E8] text-[#FF6B35]"
                      : event.visibility === "invite_only"
                      ? "bg-[#F5EEF8] text-[#8E44AD]"
                      : "bg-[#E8F8EF] text-[#27AE60]"
                  }`}>
                    {event.visibility}
                  </span>
                  <h2 className="text-base font-semibold text-gray-900 mt-1">{event.title}</h2>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                    {event.description || "No description provided."}
                  </p>
                </div>

                {/* Menu */}
                <div className="relative flex-shrink-0">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === event.id ? null : event.id)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <MoreVertical size={15} className="text-gray-400" />
                  </button>
                  {openMenuId === event.id && (
                    <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-100 rounded-xl shadow-lg z-10">
                      <button
                        onClick={() => handleDelete(event.id)}
                        disabled={deletingId === event.id}
                        className="flex items-center gap-2 w-full px-3 py-2.5 text-xs text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 size={13} />
                        {deletingId === event.id ? "Deleting..." : "Delete event"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1">
                  <MapPin size={12} className="text-[#FF6B35]" />
                  <span className="text-xs text-gray-400">{event.location_name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={12} className="text-[#FF6B35]" />
                  <span className="text-xs text-gray-400">
                    {new Date(event.start_time).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Event detail popup */}
        {selectedEvent && (
          <div
            className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-end sm:items-center justify-center p-4"
            onClick={() => setSelectedEvent(null)}
          >
            <div
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              {/* Color header */}
              <div className={`h-32 bg-gradient-to-br ${gradients[events.indexOf(selectedEvent) % gradients.length]} relative`}>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-4 right-4 bg-white bg-opacity-20 text-black rounded-full w-8 h-8 flex items-center justify-center hover:bg-opacity-30 transition"
                >
                  ✕
                </button>
                <div className="absolute bottom-4 left-4">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    selectedEvent.visibility === "public"
                      ? "bg-[#FFF0E8] text-[#FF6B35]"
                      : selectedEvent.visibility === "invite_only"
                      ? "bg-[#F5EEF8] text-[#8E44AD]"
                      : "bg-[#E8F8EF] text-[#27AE60]"
                  }`}>
                    {selectedEvent.visibility}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h2 className="text-xl font-bold text-gray-900 mb-1">{selectedEvent.title}</h2>
                <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                  {selectedEvent.description || "No description provided."}
                </p>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF0E8] flex items-center justify-center flex-shrink-0">
                      <MapPin size={14} className="text-[#FF6B35]" />
                    </div>
                    {selectedEvent.location_name}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF0E8] flex items-center justify-center flex-shrink-0">
                      <Clock size={14} className="text-[#FF6B35]" />
                    </div>
                    {new Date(selectedEvent.start_time).toLocaleDateString("en-US", {
                      weekday: "long", month: "long", day: "numeric",
                      hour: "2-digit", minute: "2-digit"
                    })}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF0E8] flex items-center justify-center flex-shrink-0">
                      <Users size={14} className="text-[#FF6B35]" />
                    </div>
                    {selectedEvent.capacity ? `${selectedEvent.capacity} spots available` : "Unlimited capacity"}
                  </div>
                </div>

                {/* Attending count placeholder */}
                <div className="bg-[#FFF8F4] rounded-2xl p-4 mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">Attending</p>
                    <p className="text-2xl font-bold text-gray-900">0</p>
                  </div>
                  <div className="flex -space-x-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#F7931E] border-2 border-white" />
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3">
                  <button className="flex-1 bg-gradient-to-r from-[#FF6B35] to-[#F7931E] text-white py-3 rounded-2xl text-sm font-medium hover:opacity-90 transition-opacity">
                    RSVP — I&apos;m going
                  </button>
                  <Link
                    href="/map"
                    className="w-12 h-12 bg-[#FFF0E8] rounded-2xl flex items-center justify-center flex-shrink-0 hover:bg-orange-100 transition-colors"
                  >
                    <MapPin size={18} className="text-[#FF6B35]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
    </main>
  );
}