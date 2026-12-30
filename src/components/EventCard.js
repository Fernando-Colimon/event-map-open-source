import { MoreHorizontal, Trash2 } from "lucide-react";
import EventBanner from "@/components/EventBanner";
import EventSticker from "@/components/EventSticker";
import { formatDate, formatTime, visibilityLabel } from "@/lib/events";

export function DateTile({ value, className = "" }) {
  const date = new Date(value);
  return (
    <span aria-hidden className={`grid w-13 place-items-center rounded-2xl bg-white py-1.5 leading-none text-ink-900 shadow-[0_2px_10px_rgba(10,11,13,0.15)] ${className}`}>
      <span className="text-[11px] font-semibold text-cobalt-700">{date.toLocaleDateString([], { month: "short" })}</span>
      <span className="wide mt-1 text-xl font-extrabold">{date.getDate()}</span>
    </span>
  );
}

const Status = ({ children, className }) => <span className={`rounded-full bg-lime-300 px-3 py-1.5 text-xs font-bold text-ink-900 ${className}`}>{children}</span>;

/** A small picture card with the name on the image, for the map. */
export function EventTile({ event, status, onOpen, selected }) {
  return (
    <article className={`card-lift group relative h-36 overflow-hidden rounded-3xl ${selected ? "outline-3 outline-offset-2 outline-cobalt-700" : ""}`}>
      <EventBanner category={event.category} bannerId={event.banner_id} sizes="360px" className="h-full" />
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 via-45% to-transparent to-75%" />
      {status && <Status className="absolute left-3 top-3">{status}</Status>}
      <div className="absolute inset-x-0 bottom-0 p-3.5 pr-16 text-white">
        <h3 className="wide truncate font-extrabold leading-tight">
          <button onClick={onOpen} className="max-w-full truncate text-left after:absolute after:inset-0 after:rounded-3xl">{event.title}</button>
        </h3>
        <p className="mt-0.5 truncate text-sm font-medium">{formatDate(event.start_time)}, {formatTime(event.start_time)}</p>
      </div>
      <EventSticker category={event.category} icon={event.icon} bannerId={event.banner_id} size={40} className="absolute! bottom-3 right-3" />
    </article>
  );
}

/** An event with its image on top. Pass onDelete to show the creator's menu, or "featured" for the wide version. */
export default function EventCard({ event, status, onOpen, onDelete, deleting, featured = false }) {
  const spots = event.capacity ? ` of ${event.capacity}` : "";
  return (
    <article className={`group relative ${featured ? "grid overflow-hidden rounded-[2rem] bg-white shadow-card md:grid-cols-[1.35fr_1fr]" : ""}`}>
      <div className="relative">
        <EventBanner category={event.category} bannerId={event.banner_id} sizes={featured ? "(min-width: 768px) 680px, 100vw" : undefined} className={featured ? "aspect-[8/5] h-full w-full" : "aspect-[8/5] rounded-3xl"} />
        <DateTile value={event.start_time} className="absolute left-3 top-3" />
        {!featured && <EventSticker category={event.category} icon={event.icon} bannerId={event.banner_id} size={52} className="absolute! -bottom-4 right-4" />}
      </div>

      <div className={featured ? "flex flex-col justify-center p-6 sm:p-9" : "px-1 pt-4"}>
        {featured && <p className="mb-3 flex items-center gap-3 font-semibold text-cobalt-700"><EventSticker category={event.category} icon={event.icon} bannerId={event.banner_id} size={44} />Next up</p>}
        <h3 className={`wide font-extrabold leading-tight text-ink-900 [overflow-wrap:anywhere] ${featured ? "line-clamp-3 text-3xl lg:text-4xl" : "line-clamp-2 pr-14 text-lg"}`}>
          <button onClick={onOpen} className="text-left after:absolute after:inset-0 after:rounded-3xl group-hover:text-cobalt-700">{event.title}</button>
        </h3>
        <p className={`text-ink-600 ${featured ? "mt-4" : "mt-1.5 truncate text-sm"}`}>{formatDate(event.start_time)}, {formatTime(event.start_time)}{featured ? <br /> : " · "}{event.location_name}</p>
        <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-500 ${featured ? "mt-5" : "mt-1.5"}`}>
          {status && <Status>{status}</Status>}
          <span>{event.attending_count}{spots} going{event.visibility !== "public" && ` · ${visibilityLabel(event.visibility)}`}</span>
        </p>
      </div>

      {onDelete && (
        <details className="absolute right-3 top-3 z-10">
          <summary aria-label={`Options for ${event.title}`} className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-full bg-white text-ink-900 shadow-[0_2px_10px_rgba(10,11,13,0.15)] transition hover:bg-ink-100 [&::-webkit-details-marker]:hidden"><MoreHorizontal size={18} /></summary>
          <button onClick={onDelete} disabled={deleting} className="absolute right-0 mt-1 flex items-center gap-2 whitespace-nowrap rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-red-700 shadow-xl hover:bg-red-50 disabled:opacity-50">
            <Trash2 size={15} />{deleting ? "Deleting…" : "Delete event"}
          </button>
        </details>
      )}
    </article>
  );
}
