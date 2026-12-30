"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { Navigation, Search } from "lucide-react";
import CategoryChips from "@/components/CategoryChips";
import { EventTile } from "@/components/EventCard";
import EventDetails from "@/components/EventDetails";
import EventMarker from "@/components/EventMarker";
import FriendOval from "@/components/FriendOval";
import { useAuth } from "@/hooks/useAuth";
import { getEvents, getFriends } from "@/lib/api";
import { hasEnded } from "@/lib/events";
import { loadMapStyle, walkingRing } from "@/lib/mapStyle";

const DEFAULT_VIEW = { center: [-82.3248, 29.6516], zoom: 12 };

export default function MapPage() {
  useAuth();
  const containerRef = useRef(null);
  const locationMarkersRef = useRef([]);
  const [map, setMap] = useState(null);
  const [bounds, setBounds] = useState(null);
  const [events, setEvents] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    let instance;

    async function start() {
      // These are independent: without events the map still works, and the other way around
      const userId = localStorage.getItem("currentUserId");
      const [style, loaded, people] = await Promise.allSettled([loadMapStyle(), getEvents(), getFriends(userId)]);
      if (cancelled) return;

      const upcoming = loaded.status === "fulfilled" ? loaded.value.filter((event) => !hasEnded(event)) : [];
      setEvents(upcoming);
      if (people.status === "fulfilled") setFriends(people.value);
      setCurrentUserId(Number(userId));
      setLoading(false);
      if (loaded.status === "rejected") setMessage("Events couldn't be loaded. Refresh to try again.");
      if (style.status === "rejected") {
        setMessage("The map couldn't be loaded. Refresh to try again.");
        return;
      }

      instance = new maplibregl.Map({ container: containerRef.current, style: style.value, ...DEFAULT_VIEW, attributionControl: false });
      instance.addControl(new maplibregl.AttributionControl({ compact: true }), "top-right");
      const viewChanged = () => {
        setBounds(instance.getBounds());
        instance.getContainer().parentElement.setAttribute("data-labels", instance.getZoom() >= 13);
      };
      instance.on("moveend", viewChanged);

      const wantedId = Number(new URLSearchParams(window.location.search).get("event"));
      const wanted = upcoming.find((event) => event.id === wantedId);
      if (wanted) {
        setSelectedId(wanted.id);
        instance.jumpTo({ center: [wanted.longitude, wanted.latitude], zoom: 14 });
      } else if (upcoming.length > 0) {
        const all = new maplibregl.LngLatBounds();
        upcoming.forEach((event) => all.extend([event.longitude, event.latitude]));
        instance.fitBounds(all, { padding: { top: 130, bottom: window.innerHeight * 0.45, left: 60, right: 60 }, maxZoom: 14, animate: false });
      }
      viewChanged();
      setMap(instance);
    }

    start();
    return () => {
      cancelled = true;
      instance?.remove();
    };
  }, []);

  const shown = events.filter((event) => category === "All" || event.category === category);
  const inView = shown
    .filter((event) => !bounds || bounds.contains([event.longitude, event.latitude]))
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
  const openEvent = events.find((event) => event.id === openId);

  function openTicket(event) {
    setSelectedId(event.id);
    setOpenId(event.id);
  }

  async function handleSearch(e) {
    e.preventDefault();
    setMessage("");
    if (!query.trim() || !map) return;
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error();
      const [place] = await response.json();
      if (!place) return setMessage("No place found with that name.");
      map.flyTo({ center: [Number(place.lon), Number(place.lat)], zoom: 14 });
    } catch {
      setMessage("Search isn't working right now. Try again in a moment.");
    }
  }

  // The position stays in this browser. It is never sent to Loop.
  function handleLocate() {
    setMessage("");
    if (!navigator.geolocation) return setMessage("This browser can't share your location.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!map) return;
        const position = [coords.longitude, coords.latitude];
        const rings = [5, 20].map((minutes) => ({ minutes, line: walkingRing(position, minutes) }));

        locationMarkersRef.current.forEach((marker) => marker.remove());
        const dot = document.createElement("div");
        dot.className = "location-marker";
        locationMarkersRef.current = [
          new maplibregl.Marker({ element: dot }).setLngLat(position).addTo(map),
          ...rings.map(({ minutes, line }) => {
            const label = document.createElement("div");
            label.className = "ring-label";
            label.textContent = `${minutes} min`;
            label.title = `About ${minutes} minutes on foot`;
            return new maplibregl.Marker({ element: label }).setLngLat(line.geometry.coordinates[0]).addTo(map);
          }),
        ];

        const data = { type: "FeatureCollection", features: rings.map(({ line }) => line) };
        if (map.getSource("walk")) {
          map.getSource("walk").setData(data);
        } else {
          map.addSource("walk", { type: "geojson", data });
          map.addLayer({ id: "walk", type: "line", source: "walk", paint: { "line-color": "#8b6b4c", "line-opacity": 0.6, "line-width": 2.5 } });
        }
        map.flyTo({ center: position, zoom: 14 });
      },
      () => setMessage("Your location isn't available. Check your browser's location permission.")
    );
  }

  return (
    <main className="fixed inset-0 overflow-hidden bg-background lg:top-18">
      <h1 className="sr-only">Events near you</h1>
      <div className="map-shell absolute inset-0 lg:left-[25rem]"><div ref={containerRef} className="h-full w-full" /></div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 lg:left-[26rem]">
        <div className="mx-auto max-w-xl">
          <div className="pointer-events-auto flex gap-2">
            <form onSubmit={handleSearch} role="search" className="relative min-w-0 flex-1">
              <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white" />
              <input type="search" aria-label="Search for a place" enterKeyHint="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="search for a place" className="h-12 w-full rounded-full bg-ink-900 pl-12 pr-4 text-white placeholder:text-white/85" />
            </form>
            <button onClick={handleLocate} aria-label="Go to my location" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink-900 text-white transition hover:bg-ink-700"><Navigation size={20} fill="currentColor" /></button>
          </div>
          {message && <p role="alert" className="pointer-events-auto mt-2 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-red-700 shadow-lg">{message}</p>}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 lg:inset-y-0 lg:left-0 lg:right-auto lg:flex lg:w-[25rem] lg:flex-col lg:bg-white">
        <CategoryChips value={category} onChange={setCategory} className="px-3 pb-2.5 lg:order-1 lg:flex-wrap lg:px-5 lg:pt-5" />
        <div className="no-scrollbar max-h-[40dvh] overflow-y-auto rounded-t-[1.75rem] bg-white pb-24 pt-5 lg:order-2 lg:max-h-none lg:flex-1 lg:rounded-none lg:pb-6 lg:pt-3">
          <section aria-label="Events in this area">
            <h2 className="headline px-5 text-lg font-extrabold">{loading ? "Looking around…" : inView.length === 0 ? "Nothing here yet" : "Happening around here"}</h2>
            {!loading && inView.length === 0 && <p className="px-5 pt-1 text-sm text-ink-500">{shown.length > 0 ? "Zoom out or move the map to find more." : "Tap create to put the first one on the map."}</p>}
            <ul className="no-scrollbar flex gap-3 overflow-x-auto px-5 py-3 lg:flex-col">
              {inView.map((event) => (
                <li key={event.id} className="w-60 shrink-0 lg:w-full">
                  <EventTile event={event} selected={selectedId === event.id} status={event.is_attending ? "You're going" : null} onOpen={() => openTicket(event)} />
                </li>
              ))}
            </ul>
          </section>

          {!loading && (
            <section aria-label="Your friends" className="pt-3">
              <h2 className="headline px-5 text-lg font-extrabold">Your people</h2>
              <ul className="no-scrollbar flex gap-4 overflow-x-auto px-5 pt-3">
                {friends.map((friend) => (
                  <li key={friend.id} className="w-16 text-center text-sm"><FriendOval id={friend.id} name={friend.name} /><span className="mt-1.5 block truncate">{friend.name}</span></li>
                ))}
                <li className="w-16 text-center text-sm"><Link href="/add-friend" className="block rounded-2xl"><span aria-hidden className="grid h-20 w-16 place-items-center rounded-full bg-ink-100 text-2xl">+</span><span className="mt-1.5 block">add</span></Link></li>
              </ul>
            </section>
          )}
        </div>
      </div>

      {map && shown.map((event) => <EventMarker key={event.id} map={map} event={event} selected={selectedId === event.id} onSelect={() => openTicket(event)} />)}

      {openEvent && (
        <EventDetails
          event={openEvent}
          isOwner={openEvent.creator_user_id === currentUserId}
          showMapLink={false}
          onClose={() => setOpenId(null)}
          onChange={(updated) => setEvents((list) => list.map((event) => (event.id === updated.id ? updated : event)))}
        />
      )}
    </main>
  );
}
