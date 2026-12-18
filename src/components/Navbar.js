import Link from "next/link";
import { MapPinned } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="w-full border-b border-brand-100 bg-white px-4 py-3">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-zinc-900">
          <span className="brand-gradient grid h-9 w-9 place-items-center rounded-full text-white">
            <MapPinned size={18} />
          </span>
          <span className="text-xl font-extrabold tracking-tight">Loop</span>
        </Link>

        <div className="flex items-center gap-1">
          <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-zinc-600 transition hover:bg-brand-50 hover:text-zinc-900">
            Sign in
          </Link>
          <Link href="/register" className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-800">
            Create account
          </Link>
        </div>
      </div>
    </nav>
  );
}
