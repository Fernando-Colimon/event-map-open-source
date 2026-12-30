import Image from "next/image";
import { Navigation, Search, Share2, ChevronLeft, Ticket, CalendarPlus } from "lucide-react";
import EventBanner from "@/components/EventBanner";
import EventSticker from "@/components/EventSticker";

// Pictures of the app for the home and sign-in pages. The map is a real one; the events are examples.

const Credit = () => <span className="absolute bottom-2 right-5 text-[10px] text-ink-600">© OpenStreetMap</span>;

export function Stickers({ items, className = "" }) {
  return items.map(({ x, y, ...sticker }) => (
    <span key={sticker.icon} className={`absolute origin-bottom -translate-x-1/2 -translate-y-full ${className}`} style={{ left: `${x}%`, top: `${y}%` }}><EventSticker {...sticker} pin /></span>
  ));
}

function Phone({ className = "", children }) {
  return (
    <div aria-hidden className={`relative w-[17.5rem] shrink-0 rounded-[3rem] bg-ink-900 p-2.5 shadow-[0_40px_80px_-20px_rgba(10,20,60,0.45),inset_0_0_0_1.5px_#4a4e58] ${className}`}>
      <div className="relative aspect-[390/844] overflow-hidden rounded-[2.4rem]">{children}</div>
      <div className="absolute left-1/2 top-5 h-5 w-20 -translate-x-1/2 rounded-full bg-ink-900" />
    </div>
  );
}

export function MapPhone({ className }) {
  return (
    <Phone className={className}>
      <Image src="/map-phone.webp" alt="" fill sizes="280px" priority className="object-cover" />
      <span className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white bg-cobalt-700 shadow-md" />
      <span className="ring-label absolute left-1/2 top-[37.8%] -translate-x-1/2 -translate-y-1/2 text-[11px]!">5 min</span>
      <Stickers items={[
        { category: "Food", icon: "coffee", x: 71, y: 37, size: 52 },
        { category: "Music", icon: "mic", x: 25, y: 47, size: 56 },
        { category: "Outdoor", icon: "bike", x: 82, y: 58, size: 50 },
        { category: "Social", icon: "dog", x: 26, y: 29, size: 46 },
        { category: "Art", icon: "art", x: 47, y: 62, size: 48 },
      ]} />
      <div className="absolute inset-x-3 top-12 flex gap-1.5">
        <span className="flex h-9 flex-1 items-center gap-2 rounded-full bg-ink-900 px-3.5 text-xs text-white"><Search size={14} />search for a place</span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-white"><Navigation size={14} fill="currentColor" /></span>
      </div>
      <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white pb-6 pl-4 pt-4">
        <p className="wide text-sm font-extrabold">happening around here</p>
        <div className="mt-2.5 flex gap-2.5 overflow-hidden">
          {[["Music", "Jazz & Blues Night", "Fri, 7:30 PM"], ["Food", "Corner Café Pop-Up", "Sat, 9:00 AM"]].map(([category, title, time]) => (
            <div key={title} className="relative h-28 w-44 shrink-0 overflow-hidden rounded-2xl">
              <EventBanner category={category} sizes="180px" className="h-full" />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 to-transparent to-65%" />
              <p className="absolute inset-x-3 bottom-2.5 text-[11px] font-medium text-white"><span className="wide block text-[13px] font-extrabold">{title}</span>{time}</p>
            </div>
          ))}
        </div>
      </div>
    </Phone>
  );
}

const Row = ({ items }) => (
  <div className="flex justify-between gap-4">
    {items.map(([label, value], i) => <p key={label} className={`text-xs font-semibold text-ink-900 ${i ? "text-right" : ""}`}><span className="block text-[11px] font-normal text-ink-500">{label}</span>{value}</p>)}
  </div>
);

/** An example ticket, the same shape as the real one in EventDetails. */
export function SampleTicket() {
  return (
    <div>
      <div className="ticket-part rounded-t-[1.75rem] p-1.5 pb-5">
        <EventBanner category="Music" sizes="280px" className="aspect-[8/5] rounded-[1.4rem]" />
        <p className="wide pt-4 text-center text-lg font-extrabold text-ink-900">Jazz & Blues Night</p>
      </div>
      <div className="ticket-part space-y-3 px-5 py-5"><Row items={[["Date", "Fri, Jan 15"], ["Time", "7:30 PM"]]} /><Row items={[["Location", "East Village Basement"]]} /></div>
      <div className="ticket-part rounded-b-[1.75rem] px-5 py-5"><Row items={[["Going", "14 of 20"], ["Who can see it", "Friends"]]} /></div>
    </div>
  );
}

export function TicketPhone({ className }) {
  const round = "grid h-9 w-9 place-items-center rounded-full bg-cobalt-800/60";
  return (
    <Phone className={className}>
      <div className="blue-screen flex h-full flex-col px-3.5 pb-5 pt-12 text-white">
        <div className="flex items-center justify-between text-sm font-semibold"><span className={round}><ChevronLeft size={16} /></span>Ticket<span className={round}><Share2 size={14} /></span></div>
        <div className="my-auto"><SampleTicket /></div>
        <div className="flex gap-1.5">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-ink-900"><CalendarPlus size={17} /></span>
          <span className="flex h-12 flex-1 items-center gap-3 rounded-full bg-cobalt-800/70 p-1 text-sm font-semibold"><span className="grid h-10 w-10 place-items-center rounded-full bg-lime-300 text-ink-900"><Ticket size={17} /></span>I&apos;m going</span>
        </div>
      </div>
    </Phone>
  );
}

/** A wide map with walking circles. */
export function MapPanel() {
  return (
    <div aria-hidden className="relative aspect-[3/2] overflow-hidden rounded-[2rem] shadow-card">
      <Image src="/map-wide.webp" alt="" fill sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
      <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-cobalt-700 shadow-md" />
      <span className="ring-label max-sm:text-[10px]! absolute left-1/2 top-[37.1%] -translate-x-1/2 -translate-y-1/2">5 min</span>
      <span className="ring-label max-sm:text-[10px]! absolute left-1/2 top-[24.2%] -translate-x-1/2 -translate-y-1/2">10 min</span>
      <Stickers className="max-sm:scale-60" items={[
        { category: "Food", icon: "pizza", x: 58, y: 50, size: 60 },
        { category: "Music", icon: "music", x: 37, y: 45, size: 60 },
        { category: "Outdoor", icon: "tree", x: 21, y: 34, size: 56 },
        { category: "Sports", icon: "trophy", x: 66, y: 74, size: 56 },
        { category: "Art", icon: "film", x: 29, y: 80, size: 60 },
      ]} />
      <Credit />
    </div>
  );
}
