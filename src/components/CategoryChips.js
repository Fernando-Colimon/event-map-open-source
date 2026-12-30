import { categories } from "@/lib/categories";
import { eventIcons } from "@/lib/icons";

export default function CategoryChips({ value, onChange, className = "" }) {
  return (
    <div role="group" aria-label="Filter by category" className={`no-scrollbar flex gap-2 overflow-x-auto p-1 ${className}`}>
      {[{ label: "All" }, ...categories].map(({ label, icon, color }) => {
        const Icon = icon && eventIcons[icon].icon;
        const active = value === label;
        return (
          <button key={label} aria-pressed={active} onClick={() => onChange(label)} className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold lowercase shadow-[0_1px_5px_rgba(10,11,13,0.18)] transition ${active ? "bg-ink-900 text-white" : "bg-white text-ink-900 hover:bg-ink-100"}`}>
            {Icon && <Icon size={16} strokeWidth={2.4} color={active ? "currentColor" : color} fill={active ? "currentColor" : color} fillOpacity={0.25} />}
            {label}
          </button>
        );
      })}
    </div>
  );
}
