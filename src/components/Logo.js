import Link from "next/link";

export default function Logo({ href = "/", className = "text-ink-900" }) {
  return (
    <Link href={href} className={`wide inline-flex items-center gap-2 text-2xl font-extrabold ${className}`}>
      <svg viewBox="0 0 32 32" aria-hidden className="h-8 w-8">
        <path d="M16 2c7.500 0 13 5.500 13 12.500C29 22 21 26 16 31 11 26 3 22 3 14.500 3 7.500 8.500 2 16 2Z" fill="var(--color-ink-900)" />
        <circle cx="16" cy="14.500" r="5.500" fill="none" stroke="var(--color-lime-300)" strokeWidth="3.500" />
      </svg>
      loop
    </Link>
  );
}
