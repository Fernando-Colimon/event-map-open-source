"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import maplibregl from "maplibre-gl";
import EventSticker from "@/components/EventSticker";

/** Puts an event's sticker on the map. Only render this once the map exists. */
export default function EventMarker({ map, event, selected, onSelect }) {
  const [element] = useState(() => {
    const el = document.createElement("div");
    el.className = "event-marker";
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    return el;
  });
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  useEffect(() => {
    const marker = new maplibregl.Marker({ element, anchor: "bottom" })
      .setLngLat([event.longitude, event.latitude])
      .addTo(map);
    // MapLibre labels every marker "Map marker" when it is added
    element.setAttribute("aria-label", event.title);

    const select = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      onSelectRef.current();
    };
    element.addEventListener("click", select);
    element.addEventListener("keydown", select);
    return () => {
      element.removeEventListener("click", select);
      element.removeEventListener("keydown", select);
      marker.remove();
    };
  }, [map, element, event.title, event.longitude, event.latitude]);

  useEffect(() => {
    element.setAttribute("data-selected", selected);
  }, [element, selected]);

  return createPortal(
    <div className="relative flex flex-col items-center">
      <div className="marker-sticker"><EventSticker category={event.category} icon={event.icon} bannerId={event.banner_id} size={54} pin /></div>
      <span className="mt-2 h-1.5 w-2.5 rounded-full bg-[#6b5b4d]" />
      <span className="marker-label absolute top-full w-32 text-center text-xs font-bold leading-tight text-ink-900">{event.title}</span>
    </div>,
    element
  );
}
