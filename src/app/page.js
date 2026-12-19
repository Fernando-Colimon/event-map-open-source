"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";

const events = [
  { title: "Music in the Park", location: "Central Park", time: "Sat · 6:00 PM", tag: "Free", color: "from-[#FF6B35] to-[#F7931E]", tagColor: "text-[#FF6B35] bg-[#FFF0E8]" },
  { title: "Morning Trail Run", location: "Blue Ridge Trail", time: "Sun · 7:00 AM", tag: "Outdoor", color: "from-[#2ECC71] to-[#27AE60]", tagColor: "text-[#27AE60] bg-[#E8F8EF]" },
  { title: "Art & Coffee Fair", location: "Downtown Gallery", time: "Fri · 10:00 AM", tag: "Today", color: "from-[#3498DB] to-[#2980B9]", tagColor: "text-[#2980B9] bg-[#E8F4FD]" },
  { title: "Rooftop Yoga", location: "City Center", time: "Sat · 8:00 AM", tag: "Wellness", color: "from-[#9B59B6] to-[#8E44AD]", tagColor: "text-[#8E44AD] bg-[#F5EEF8]" },
  { title: "Food Truck Festival", location: "Riverside Park", time: "Sun · 12:00 PM", tag: "Food", color: "from-[#E74C3C] to-[#C0392B]", tagColor: "text-[#C0392B] bg-[#FDEDEC]" },
  { title: "Photography Walk", location: "Old Town", time: "Sat · 9:00 AM", tag: "Creative", color: "from-[#F39C12] to-[#D68910]", tagColor: "text-[#D68910] bg-[#FEF9E7]" },
  { title: "Beach Volleyball", location: "South Beach", time: "Sat · 4:00 PM", tag: "Sport", color: "from-[#1ABC9C] to-[#17A589]", tagColor: "text-[#17A589] bg-[#E8F8F5]" },
  { title: "Night Market", location: "Pearl District", time: "Fri · 6:00 PM", tag: "Social", color: "from-[#2C3E50] to-[#34495E]", tagColor: "text-[#34495E] bg-[#EAECEE]" },
];

export default function Home() {
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame;
    let pos = 0;

    const scroll = () => {
      pos += 0.5;
      if (pos >= el.scrollWidth / 2) pos = 0;
      el.scrollLeft = pos;
      frame = requestAnimationFrame(scroll);
    };

    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background px-4 pb-20 pt-12 text-zinc-900">
        <section className="mx-auto max-w-7xl">
          <div className="overflow-hidden rounded-[1.75rem] brand-gradient px-6 py-16 text-center text-white sm:px-10 sm:py-20 lg:py-24 animate-enter">
            <div className="mx-auto max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.17em] text-white/80">Loop</p>
              <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                Get outside.
                <span className="block">Find your people.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
                Loop connects you with local events, outdoor adventures, and the people who love them. Browse events on a map, invite friends, and make every weekend count.
              </p>

              <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-2 shadow-[0_12px_32px_rgba(35,18,84,0.18)] sm:flex-row">
                <div className="flex flex-1 items-center gap-3 px-4 py-3 text-left text-zinc-500">
                  <MapPin size={19} className="text-zinc-400" />
                  <span className="text-sm sm:text-base">Events, friends, and places near you</span>
                </div>
                <Link href="/register" className="group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 font-bold text-white transition hover:bg-brand-800">
                  Start exploring
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-14 max-w-6xl">
            <div className="mb-7 max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900">Everything happening, minus the clutter.</h2>
              <p className="mt-3 leading-7 text-zinc-500">A simple way to find a plan, invite someone, or see what&apos;s close.</p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {[
                { icon: CalendarDays, title: "Find something to do", text: "Browse events without digging through a dozen different apps." },
                { icon: MapPin, title: "See it on the map", text: "Jump from a list of plans to the places they're actually happening." },
                { icon: Users, title: "Bring your friends", text: "Keep invites and your social plans connected to the event itself." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="card-lift rounded-2xl border border-zinc-200 bg-white p-6">
                  <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-leaf-100 text-leaf-700">
                    <Icon size={21} />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900">{title}</h3>
                  <p className="mt-2 leading-6 text-zinc-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative mx-auto mt-16 max-w-7xl overflow-hidden">
          <h2 className="mb-5 text-center text-sm font-bold text-brand-700">The kind of plans you&apos;ll find</h2>
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent" />
          <div ref={scrollRef} className="flex gap-4 overflow-hidden">
            {[...events, ...events].map((event, i) => (
              <div key={i} aria-hidden={i >= events.length} className="w-56 shrink-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                <div className={`h-28 bg-gradient-to-br ${event.color}`} />
                <div className="p-4">
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${event.tagColor}`}>{event.tag}</span>
                  <p className="mt-3 font-bold leading-tight text-zinc-900">{event.title}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500"><MapPin size={12} />{event.location}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500"><CalendarDays size={12} />{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-16 text-center text-xs text-zinc-500">© 2026 Loop · Open source</footer>
      </main>
    </>
  );
}
