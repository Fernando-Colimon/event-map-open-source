"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPinned, Plus, Ticket, UserRound, UsersRound } from "lucide-react";
import Logo from "@/components/Logo";

const tabs = [
  { name: "Map", href: "/map", icon: MapPinned },
  { name: "Events", href: "/events", icon: Ticket },
  { name: "Create", href: "/create-event", icon: Plus },
  { name: "Friends", href: "/friends", icon: UsersRound, also: ["/add-friend", "/invites"] },
  { name: "Profile", href: "/profile", icon: UserRound },
];

/** The app's main menu: a bar at the top on computers, a floating bar at the bottom on phones. */
export default function BottomNav() {
  const pathname = usePathname();
  if (["/", "/login", "/register"].includes(pathname)) return null;
  const isActive = ({ href, also = [] }) => pathname === href || also.includes(pathname);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 hidden h-18 border-b border-ink-200 bg-white/90 backdrop-blur-lg lg:block">
        <nav aria-label="Main" className="mx-auto flex h-full max-w-[90rem] items-center gap-10 px-6">
          <Logo href="/map" />
          <div className="flex h-full flex-1 items-center gap-1">
            {tabs.filter(({ name }) => name !== "Create").map((tab) => (
              <Link key={tab.href} href={tab.href} aria-current={isActive(tab) ? "page" : undefined} className={`rounded-full px-4 py-2.5 font-semibold transition ${isActive(tab) ? "bg-ink-100 text-ink-900" : "text-ink-500 hover:text-ink-900"}`}>{tab.name}</Link>
            ))}
          </div>
          <Link href="/create-event" className="btn btn-dark px-5! py-2.5!"><Plus size={18} strokeWidth={2.6} />Create event</Link>
        </nav>
      </header>

      <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-3 lg:hidden">
        <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-between rounded-full bg-ink-900 p-1.5 shadow-[0_12px_32px_rgba(10,11,13,0.3)]">
          {tabs.map((tab) => {
            const active = isActive(tab);
            const Icon = tab.icon;
            return (
              <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined} className={`flex h-13 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition focus-visible:outline-lime-300 ${active ? "bg-lime-300 text-ink-900" : "text-white/75 hover:text-white"}`}>
                <Icon size={20} strokeWidth={2.2} />
                <span className="text-[11px] font-semibold lowercase leading-none">{tab.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
