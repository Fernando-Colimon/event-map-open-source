import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import EventSticker from "@/components/EventSticker";
import Logo from "@/components/Logo";
import Navbar from "@/components/Navbar";
import { MapPanel, MapPhone, SampleTicket, TicketPhone } from "@/components/Phones";
import { categories, coverUrl } from "@/lib/categories";
import { visibilities } from "@/lib/events";

const GITHUB_URL = "https://github.com/Fernando-Colimon/event-map-open-source";

const captions = {
  Music: "Gigs, open mics, listening nights",
  Food: "Pop-ups, markets, potlucks",
  Outdoor: "Hikes, picnics, camping",
  Sports: "Pickup games and group runs",
  Art: "Shows, workshops, film nights",
  Social: "Meetups, parties, game nights",
  Photo: "Photo walks and shoots",
  Other: "Whatever you come up with",
};

function Heading({ children, className = "" }) {
  return <h2 className={`headline text-4xl font-extrabold leading-[1.05] sm:text-5xl ${className}`}>{children}</h2>;
}

export default function Home() {
  return (
    <div className="overflow-x-clip bg-white">
      <div className="bg-linear-to-b from-sky-100 to-[#f2f9fc]">
        <Navbar />
        <header className="mx-auto grid max-w-7xl items-center gap-x-8 gap-y-14 px-5 pt-10 lg:h-[43rem] lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-0">
          <div className="lg:pb-16">
            <h1 className="headline text-[3.25rem] font-extrabold leading-[1.02] sm:text-7xl xl:text-[5.5rem]">Get outside. Find your people.</h1>
            <p className="mt-7 max-w-md text-xl leading-8 text-ink-700">Loop is a map of what&apos;s happening around you. Pick a plan, invite your friends, and go.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/register" className="btn btn-dark text-lg">Start exploring</Link>
              <a href="#explore" className="btn bg-white text-lg text-ink-900 hover:bg-ink-100">See what&apos;s on it</a>
            </div>
          </div>
          <div className="flex h-[30rem] justify-center self-end overflow-hidden px-6 pt-6 sm:h-[36rem] lg:h-[41rem] lg:overflow-visible lg:[clip-path:inset(-10rem_-20rem_0_-5rem)]">
            <MapPhone className="z-10 h-fit -rotate-3" />
            <TicketPhone className="-ml-20 mt-14 hidden h-fit rotate-6 sm:block" />
          </div>
        </header>
      </div>

      <main>
        <section id="explore" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-20 lg:px-8 lg:py-28">
          <Heading className="max-w-2xl">Something for every kind of weekend</Heading>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-5">
            {categories.map(({ label }) => (
              <li key={label} className="group">
                <div className="relative">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><Image src={coverUrl(label)} alt="" fill sizes="(min-width: 1024px) 310px, 50vw" className="object-cover transition duration-500 group-hover:scale-105" /></div>
                  <EventSticker category={label} size={52} className="absolute! -bottom-4 right-4" />
                </div>
                <h3 className="wide mt-4 text-lg font-extrabold">{label}</h3>
                <p className="mt-0.5 text-ink-600">{captions[label]}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="map" className="scroll-mt-6 bg-[#f7f1e4]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-16 lg:px-8 lg:py-28">
            <div>
              <Heading>See what&apos;s a short walk away</Heading>
              <p className="mt-5 text-lg leading-8 text-ink-700">Every event is a sticker its host picked. Tap the arrow to see how far you&apos;d get on foot. Your location stays on your device.</p>
            </div>
            <MapPanel />
          </div>
        </section>

        <section id="tickets" className="mx-auto max-w-7xl scroll-mt-6 px-5 pt-20 lg:px-8 lg:pt-28">
          <div className="blue-screen grid items-center gap-12 overflow-hidden rounded-[2.5rem] px-6 pt-14 text-white sm:px-12 lg:grid-cols-2 lg:px-20 lg:pt-0">
            <div className="lg:py-28">
              <Heading>Say yes, get a ticket</Heading>
              <p className="mt-5 max-w-md text-lg leading-8">The date, the place and how many people are going, all in one spot. Save it to your calendar or send it to a friend.</p>
              <Link href="/register" className="btn mt-8 bg-lime-300 text-lg text-ink-900 hover:bg-white">Get your first one</Link>
            </div>
            <div aria-hidden className="mx-auto w-80 max-w-full rotate-3 pb-14 lg:py-16"><SampleTicket /></div>
          </div>
        </section>

        <section id="privacy" className="mx-auto grid max-w-7xl scroll-mt-6 items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:gap-20 lg:px-8 lg:py-28">
          <div>
            <Heading>You decide who sees it</Heading>
            <p className="mt-5 max-w-md text-lg leading-8 text-ink-700">New events are shared with friends only until you change that. Other people see your name, never your email.</p>
          </div>
          <ul className="divide-y divide-ink-200 rounded-[2rem] bg-white px-6 shadow-card sm:px-8">
            {visibilities.map(({ value, label, hint }) => (
              <li key={value} className="flex items-center gap-4 py-5">
                <div className="flex-1"><p className="font-bold">{label}</p><p className="text-ink-600">{hint}</p></div>
                {value === "friends" && <span className="flex items-center gap-1.5 rounded-full bg-cobalt-700 py-1.5 pl-2.5 pr-3.5 text-sm font-semibold text-white"><Check size={15} strokeWidth={3} />Default</span>}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="bg-ink-900 text-white">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-20 lg:px-8 lg:pt-24">
          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
            <Heading className="max-w-2xl sm:text-6xl">The next good plan is nearby</Heading>
            <Link href="/register" className="btn shrink-0 bg-lime-300 text-lg text-ink-900 hover:bg-white">Join Loop</Link>
          </div>
          <div className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t border-white/20 pt-8">
            <Logo className="text-white [&_path]:fill-white [&_circle]:stroke-ink-900" />
            <div className="flex flex-wrap gap-6 font-semibold text-white/80">
              <Link href="/login" className="hover:text-white">Sign in</Link>
              <a href={GITHUB_URL} className="hover:text-white">GitHub</a>
              <a href="https://www.openstreetmap.org/copyright" className="hover:text-white">Map data © OpenStreetMap</a>
            </div>
            <p className="text-sm text-white/70">© 2026 Loop. Open source.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
