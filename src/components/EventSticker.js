import { API_BASE_URL } from "@/lib/api";
import { getCategory } from "@/lib/categories";
import { eventIcons } from "@/lib/icons";

const LOBES = Array.from({ length: 10 }, (_, i) => {
  const angle = (i * Math.PI) / 5;
  return { x: (32 + 17 * Math.cos(angle)).toFixed(2), y: (32 + 17 * Math.sin(angle)).toFixed(2) };
});

// Little gaps in the ink, like a rubber stamp
const SPECKS = [[18, 22, 0.9], [23, 45, 0.7], [44, 17, 0.8], [47, 40, 1], [38, 50, 0.7], [15, 34, 0.6], [30, 14, 0.7], [50, 29, 0.6], [26, 51, 0.5], [42, 47, 0.6]];

function Badge({ shape, color }) {
  if (shape === "ring") return <circle cx="32" cy="32" r="24.500" fill="none" stroke={color} strokeWidth="3" />;
  if (shape === "square") return <rect x="12.500" y="12.500" width="39" height="39" rx="7" fill={color} transform="rotate(-5 32 32)" />;
  return (
    <g fill={color}>
      <circle cx="32" cy="32" r="18" />
      {LOBES.map(({ x, y }) => <circle key={`${x},${y}`} cx={x} cy={y} r="7" />)}
    </g>
  );
}

/**
 * The event's own map icon: its photo, the icon its creator picked, or its category's icon.
 * With "pin" it gets a tail pointing down at the exact spot.
 */
export default function EventSticker({ category, icon, bannerId, photoUrl, size = 56, pin = false, className = "" }) {
  const { color, shape, icon: categoryIcon } = getCategory(category);
  const photo = photoUrl ?? (bannerId ? `${API_BASE_URL}/banners/${bannerId}` : null);

  if (icon === "photo" && photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt="" style={{ width: size, height: size }} className={`shrink-0 border-4 border-white object-cover shadow-[0_2px_8px_rgba(10,11,13,0.3)] ${className}`} />
    );
  }

  const Icon = (eventIcons[icon] ?? eventIcons[categoryIcon]).icon;
  const ink = shape === "ring" ? color : "white";
  return (
    <span aria-hidden className={`relative inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(10,11,13,0.25)]">
        {pin && <path d="M22 58 32 71 42 58Z" fill="white" />}
        <circle cx="32" cy="32" r="31" fill="white" />
        <Badge shape={shape} color={color} />
        <g fill="white">{SPECKS.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} />)}</g>
      </svg>
      <Icon size={size * 0.42} strokeWidth={2.4} color={ink} fill={ink} fillOpacity={0.25} className="relative" />
    </span>
  );
}
