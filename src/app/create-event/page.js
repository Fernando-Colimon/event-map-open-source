"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { createEvent, uploadEventBanner } from "@/lib/api";
import { categories, coverUrl, getCategory } from "@/lib/categories";
import { fetchCover, prepareBanner } from "@/lib/image";
import CoverPicker from "@/components/CoverPicker";
import EventBanner from "@/components/EventBanner";
import { DateTile } from "@/components/EventCard";
import EventSticker from "@/components/EventSticker";
import { eventIcons } from "@/lib/icons";
import { visibilities } from "@/lib/events";
import { Image as ImageIcon, ImagePlus } from "lucide-react";

export default function CreateEventPage() {
  useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    // Nothing is public unless its creator chooses that
    visibility: "friends",
    category: "Social",
    icon: "",
    start_time: "",
    end_time: "",
    capacity: "",
    location_name: "",
    address: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null); // { blob, url }
  const [cover, setCover] = useState(null); // a category label; null follows the event's category
  const [createdEventId, setCreatedEventId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
  }, [router]);

  const shownCover = cover ?? formData.category;
  // Until an icon is picked, it follows the category
  const selectedIcon = formData.icon || getCategory(formData.category).icon;
  const iconChoices = Object.entries(eventIcons).map(([value, { label, icon }]) => ({ value, label, Icon: icon }));
  if (banner) iconChoices.unshift({ value: "photo", label: "Your photo", Icon: ImageIcon });

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleBannerChange(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setMessage("");
    try {
      const blob = await prepareBanner(file);
      if (banner) URL.revokeObjectURL(banner.url);
      setBanner({ blob, url: URL.createObjectURL(blob) });
    } catch (error) {
      setMessage(error.message);
    }
  }

  function pickCover(label) {
    if (banner) removeBanner();
    setCover(label);
  }

  function removeBanner() {
    URL.revokeObjectURL(banner.url);
    setBanner(null);
    if (formData.icon === "photo") setFormData({ ...formData, icon: "" });
  }

  async function geocodeAddress(address) {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Failed to validate address.");
    const results = await response.json();
    if (!results || results.length === 0) throw new Error("Please enter a valid address.");
    return { latitude: Number(results[0].lat), longitude: Number(results[0].lon), displayName: results[0].display_name };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    const currentUserId = localStorage.getItem("currentUserId");
    if (!currentUserId) {
      setMessage("No logged-in user found. Please sign in first.");
      setLoading(false);
      return;
    }
    if (!formData.address.trim()) {
      setMessage("Please enter a valid address.");
      setLoading(false);
      return;
    }

    try {
      // If only the image failed last time, don't create the event again
      let eventId = createdEventId;
      if (!eventId) {
        const geocoded = await geocodeAddress(formData.address);
        const event = await createEvent({
          title: formData.title,
          description: formData.description,
          visibility: formData.visibility,
          category: formData.category,
          icon: formData.icon || null,
          start_time: `${formData.start_time}:00`,
          end_time: `${formData.end_time}:00`,
          capacity: formData.capacity ? Number(formData.capacity) : null,
          location_name: formData.location_name || geocoded.displayName,
          latitude: geocoded.latitude,
          longitude: geocoded.longitude,
        });
        eventId = event.id;
        setCreatedEventId(eventId);
      }

      // The category's own cover is shown without uploading anything
      if (banner || shownCover !== formData.category) {
        try {
          await uploadEventBanner(eventId, banner?.blob ?? (await fetchCover(coverUrl(shownCover))));
        } catch (error) {
          setMessage(`Your event was created, but the image wasn't uploaded: ${error.message} Try again, or pick the category's own cover to continue.`);
          return;
        }
      }
      router.push(`/map?event=${eventId}`);
    } catch (error) {
      setMessage(error.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  }

  const visibility = visibilities.find(({ value }) => value === formData.visibility);

  return (
    <main className="page">
      <h1 className="headline text-4xl font-extrabold text-ink-900 sm:text-6xl">Make a plan</h1>

      <form onSubmit={handleSubmit} className="mt-7 grid items-start gap-8 lg:grid-cols-[1fr_24rem] lg:gap-12">
        <div className="grid gap-7 rounded-[2rem] bg-white p-5 shadow-card sm:p-9">
          <div><label htmlFor="title" className="label">Event name</label><input id="title" name="title" placeholder="Friday rooftop meetup" value={formData.title} onChange={handleChange} className="field" required /></div>
          <div><label htmlFor="description" className="label">Description</label><textarea id="description" name="description" placeholder="What should people know?" value={formData.description} onChange={handleChange} className="field min-h-28 resize-y" /></div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="start_time" className="label">Starts</label><input id="start_time" type="datetime-local" name="start_time" value={formData.start_time} onChange={handleChange} className="field" required /></div>
            <div><label htmlFor="end_time" className="label">Ends</label><input id="end_time" type="datetime-local" name="end_time" min={formData.start_time} value={formData.end_time} onChange={handleChange} className="field" required /></div>
            <div><label htmlFor="location_name" className="label">Venue name</label><input id="location_name" name="location_name" placeholder="Reitz Union" value={formData.location_name} onChange={handleChange} className="field" required /></div>
            <div><label htmlFor="address" className="label">Street address</label><input id="address" name="address" placeholder="Street, city" value={formData.address} onChange={handleChange} className="field" required /></div>
            <div><label htmlFor="category" className="label">Category</label><select id="category" name="category" value={formData.category} onChange={handleChange} className="field">{categories.map(({ label }) => <option key={label} value={label}>{label}</option>)}</select></div>
            <div><label htmlFor="capacity" className="label">Spots</label><input id="capacity" type="number" min="1" name="capacity" placeholder="No limit" value={formData.capacity} onChange={handleChange} className="field" /></div>
          </div>

          <fieldset>
            <legend className="label">Who can see it</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {visibilities.map(({ value, label }) => (
                <label key={value} className="cursor-pointer rounded-full bg-ink-100 px-3 py-3 text-center text-sm font-semibold text-ink-700 transition hover:bg-ink-200 has-checked:bg-cobalt-700 has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cobalt-700">
                  <input type="radio" name="visibility" value={value} checked={formData.visibility === value} onChange={handleChange} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink-500">{visibility.hint}</p>
          </fieldset>

          <fieldset>
            <legend className="label">Map icon</legend>
            <div className="flex flex-wrap gap-1.5">
              {iconChoices.map(({ value, label, Icon }) => (
                <label key={value} title={label} className="grid h-11 w-11 cursor-pointer place-items-center rounded-xl bg-ink-100 text-ink-700 transition hover:bg-ink-200 has-checked:bg-cobalt-700 has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cobalt-700">
                  <input type="radio" name="icon" value={value} checked={selectedIcon === value} onChange={handleChange} aria-label={label} className="sr-only" />
                  <Icon size={20} />
                </label>
              ))}
            </div>
            {banner && <p className="mt-2 text-sm text-ink-500">The first choice puts your photo on the map.</p>}
          </fieldset>
        </div>

        <div className="lg:sticky lg:top-26">
          <div className="rounded-[2rem] bg-white p-3 shadow-card">
            <div className="relative">
              <EventBanner category={shownCover} previewUrl={banner?.url} className="aspect-[8/5] rounded-3xl" />
              {formData.start_time && <DateTile value={formData.start_time} className="absolute left-3 top-3" />}
              <EventSticker category={formData.category} icon={selectedIcon} photoUrl={banner?.url} size={60} className="absolute! -bottom-5 right-4" />
            </div>
            <div className="px-2 pb-2 pt-4">
              <p className="wide pr-20 text-xl font-extrabold leading-tight [overflow-wrap:anywhere]">{formData.title || "Your event"}</p>
              <p className="mt-1 truncate text-ink-600">{formData.location_name || "Somewhere good"}</p>
            </div>
            <fieldset className="mt-2 border-t border-ink-200 px-2 pb-2 pt-4">
              <legend className="sr-only">Cover image</legend>
              <p className="label">Cover image</p>
              <CoverPicker value={banner ? null : shownCover} onPick={pickCover} />
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink-100 px-4 py-2.5 text-ink-900 transition focus-within:outline-2 hover:bg-ink-200">
                  <ImagePlus size={16} />
                  {banner ? "Change your image" : "Use your own image"}
                  <input type="file" accept="image/*" onChange={handleBannerChange} className="sr-only" />
                </label>
                {banner && <button type="button" onClick={removeBanner} className="text-ink-500 hover:underline">Remove</button>}
              </div>
            </fieldset>
          </div>

          {message && <p role="alert" className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}
          <button type="submit" disabled={loading} className="mt-5 w-full rounded-full bg-ink-900 px-5 py-3.5 font-bold text-white transition hover:bg-ink-700 disabled:opacity-50">{loading ? "Creating…" : "Put it on the map"}</button>
        </div>
      </form>
    </main>
  );
}
