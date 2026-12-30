import Link from "next/link";
import Logo from "@/components/Logo";

const links = [["#explore", "Explore"], ["#map", "The map"], ["#tickets", "Tickets"], ["#privacy", "Privacy"]];

export default function Navbar() {
  return (
    <nav aria-label="Main" className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">
      <Logo />
      <div className="hidden items-center gap-7 font-semibold text-ink-700 md:flex">
        {links.map(([href, label]) => <a key={href} href={href} className="rounded transition hover:text-cobalt-700">{label}</a>)}
      </div>
      <div className="flex items-center gap-1">
        <Link href="/login" className="rounded-full px-4 py-2.5 font-semibold text-ink-800 transition hover:bg-white">Sign in</Link>
        <Link href="/register" className="btn btn-dark px-5! py-2.5!">Join Loop</Link>
      </div>
    </nav>
  );
}
