"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { createEvent, uploadEventBanner } from "@/lib/api";
import { categories } from "@/lib/categories";
import { prepareBanner } from "@/lib/image";
import EventBanner from "@/components/EventBanner";
import { ArrowLeft, CalendarPlus, ImagePlus, MapPin } from "lucide-react";

export default function CreateEventPage() {
  useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    visibility: "public",
    category: "Social",
    start_time: "",
    end_time: "",
    capacity: "",
    location_name: "",
    address: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null); // { blob, url }
  const [createdEventId, setCreatedEventId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
  }, [router]);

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

  function removeBanner() {
    URL.revokeObjectURL(banner.url);
    setBanner(null);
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
          creator_user_id: Number(currentUserId),
          title: formData.title,
          description: formData.description,
          visibility: formData.visibility,
          category: formData.category,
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

      if (banner) {
        try {
          await uploadEventBanner(eventId, banner.blob);
        } catch (error) {
          setMessage(`Your event was created, but the image wasn't uploaded: ${error.message} Try again, or remove the image to continue.`);
          return;
        }
      }
      router.push("/events");
    } catch (error) {
      setMessage(`Error: ${error.message || "Failed to create event"}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 pb-32 pt-9">
      <div className="mx-auto max-w-3xl">
        <button onClick={() => router.back()} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 transition hover:text-zinc-900"><ArrowLeft size={16} />Back</button>

        <div className="mb-7">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-brand-700"><CalendarPlus size={16} /> Create on Loop</div>
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900">Create an event</h1>
          <p className="mt-2 text-zinc-500">Add the details. We&apos;ll handle the pin.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <div className="grid gap-6">
            <div>
              <p className="mb-2 text-sm font-semibold text-zinc-700">Banner</p>
              <EventBanner category={formData.category} previewUrl={banner?.url} className="aspect-[5/2] rounded-xl" />
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm font-semibold">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-zinc-700 transition focus-within:outline-2 hover:bg-zinc-100">
                  <ImagePlus size={16} />
                  {banner ? "Change image" : "Add your own image"}
                  <input type="file" accept="image/*" onChange={handleBannerChange} className="sr-only" />
                </label>
                {banner ? (
                  <button type="button" onClick={removeBanner} className="text-zinc-500 hover:underline">Use default</button>
                ) : (
                  <span className="font-normal text-zinc-500">Optional. The default matches your category.</span>
                )}
              </div>
            </div>

            <div><label className="mb-2 block text-sm font-semibold text-zinc-700">Event title</label><input name="title" placeholder="Friday rooftop meetup" value={formData.title} onChange={handleChange} className="field" required /></div>
            <div><label className="mb-2 block text-sm font-semibold text-zinc-700">Description</label><textarea name="description" placeholder="What should people know?" value={formData.description} onChange={handleChange} className="field min-h-28 resize-y" /></div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div><label htmlFor="category" className="mb-2 block text-sm font-semibold text-zinc-700">Category</label><select id="category" name="category" value={formData.category} onChange={handleChange} className="field">{categories.map(({ label }) => <option key={label} value={label}>{label}</option>)}</select></div>
              <div><label className="mb-2 block text-sm font-semibold text-zinc-700">Visibility</label><select name="visibility" value={formData.visibility} onChange={handleChange} className="field"><option value="public">Public</option><option value="invite_only">Invite Only</option><option value="private">Private</option></select></div>
              <div><label className="mb-2 block text-sm font-semibold text-zinc-700">Capacity</label><input type="number" name="capacity" placeholder="Optional" value={formData.capacity} onChange={handleChange} className="field" /></div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div><label className="mb-2 block text-sm font-semibold text-zinc-700">Starts</label><input type="datetime-local" name="start_time" value={formData.start_time} onChange={handleChange} className="field" required /></div>
              <div><label className="mb-2 block text-sm font-semibold text-zinc-700">Ends</label><input type="datetime-local" name="end_time" value={formData.end_time} onChange={handleChange} className="field" required /></div>
            </div>

            <div className="rounded-xl bg-zinc-50 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold text-zinc-800"><MapPin size={17} className="text-brand-700" />Location</div>
              <div className="grid gap-4">
                <input name="location_name" placeholder="Venue name — e.g. Reitz Union" value={formData.location_name} onChange={handleChange} className="field" required />
                <input name="address" placeholder="Full street address" value={formData.address} onChange={handleChange} className="field" required />
              </div>
            </div>

            {message && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}
            <button type="submit" disabled={loading} className="rounded-xl bg-brand-700 px-6 py-3.5 font-bold text-white transition hover:bg-brand-800 disabled:opacity-50">{loading ? "Creating..." : "Create event"}</button>
          </div>
        </form>
      </div>
    </main>
  );
}
