"use client";

import Link from "next/link";
import { MapPin, Users, Calendar, Compass, ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";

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
    if (!el) return;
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
    <main className="min-h-screen bg-[#FFF8F4] flex flex-col">

      {/* Navbar */}
      <nav className="w-full px-6 py-5 flex items-center justify-between border-b border-orange-100">
        <span className="text-xl font-bold bg-gradient-to-r from-[#FF6B35] to-[#F7931E] bg-clip-text text-transparent">
          Loop
        </span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            Sign in
          </Link>
          <Link
            href="/register"
            className="text-sm bg-gradient-to-r from-[#FF6B35] to-[#F7931E] text-white px-5 py-2 rounded-xl font-medium hover:opacity-90 transition-opacity"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white border border-orange-100 text-[#FF6B35] text-xs font-medium px-4 py-2 rounded-full mb-8 shadow-sm">
          <MapPin size={12} />
          Discover what&apos;s happening near you
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-5 max-w-2xl">
          Get outside.{" "}
          <span className="bg-gradient-to-r from-[#FF6B35] to-[#F7931E] bg-clip-text text-transparent">
            Find your people.
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-lg text-gray-400 max-w-lg mb-10 leading-relaxed">
          Loop connects you with local events, outdoor adventures, and the people who love them. Browse events on a map, invite friends, and make every weekend count.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-20">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-[#F7931E] text-white px-8 py-4 rounded-2xl text-sm font-medium hover:opacity-90 transition-opacity shadow-lg shadow-orange-100"
          >
            Start exploring <ArrowRight size={16} />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-white text-gray-600 px-8 py-4 rounded-2xl text-sm font-medium border border-gray-200 hover:border-gray-300 transition-colors"
          >
            Sign in
          </Link>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          {[
            { icon: <MapPin size={14} />, label: "Interactive map" },
            { icon: <Users size={14} />, label: "Friends & invites" },
            { icon: <Calendar size={14} />, label: "Local events" },
            { icon: <Compass size={14} />, label: "Outdoor adventures" },
          ].map((item) => (
            <div
              key={item.label}
              className="inline-flex items-center gap-2 bg-white border border-gray-100 text-gray-500 text-sm px-4 py-2 rounded-full shadow-sm"
            >
              <span className="text-[#FF6B35]">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </div>

      </section>

            {/* Scrolling events strip */}
      <div className="relative pb-10">
        <p className="text-center text-xs text-gray-300 uppercase tracking-widest mb-4">
          Events happening now
        </p>

        {/* Fade edges */}
        <div className="absolute left-0 top-8 bottom-0 w-24 bg-gradient-to-r from-[#FFF8F4] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-8 bottom-0 w-24 bg-gradient-to-l from-[#FFF8F4] to-transparent z-10 pointer-events-none" />

        <div
          ref={scrollRef}
          className="flex gap-3 overflow-hidden"
          style={{ scrollbarWidth: "none", paddingLeft: "96px", paddingRight: "96px" }}
        >
          {[...events, ...events].map((event, i) => (
            <div
              key={i}
              className="flex-shrink-0 bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm"
              style={{ width: "calc((100vw - 240px) / 5)" }}
            >
              <div className={`h-32 bg-gradient-to-br ${event.color}`} />
              <div className="p-3">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${event.tagColor}`}>
                  {event.tag}
                </span>
                <p className="text-sm font-medium text-gray-900 mt-2 leading-tight">{event.title}</p>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin size={10} className="text-gray-300" />
                  <p className="text-xs text-gray-400">{event.location}</p>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar size={10} className="text-gray-300" />
                  <p className="text-xs text-gray-400">{event.time}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-300 border-t border-orange-50">
        © 2026 Loop · Open source
      </footer>

    </main>
  );
}