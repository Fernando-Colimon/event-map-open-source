import Image from "next/image";
import { Check } from "lucide-react";
import { categories, coverUrl } from "@/lib/categories";

/** Loop's eight covers. "value" is the chosen category label, or null when none is. */
export default function CoverPicker({ value, onPick, disabled = false, className = "grid-cols-4" }) {
  return (
    <div role="group" aria-label="Cover images" className={`grid gap-2 ${className}`}>
      {categories.map(({ label }) => (
        <button key={label} type="button" title={label} aria-label={`${label} cover`} aria-pressed={value === label} disabled={disabled} onClick={() => onPick(label)} className="group relative aspect-[8/5] overflow-hidden rounded-xl outline-offset-2 disabled:opacity-50 aria-pressed:outline-3 aria-pressed:outline-cobalt-700">
          <Image src={coverUrl(label)} alt="" fill sizes="120px" className="object-cover transition duration-300 group-hover:scale-105" />
          {value === label && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-cobalt-700 text-white"><Check size={13} strokeWidth={3} /></span>}
        </button>
      ))}
    </div>
  );
}
