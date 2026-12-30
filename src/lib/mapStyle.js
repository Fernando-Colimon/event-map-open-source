// Free map data from OpenFreeMap (no key needed), recolored to look like Loop.
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const LAND = "#f3ebdc";
const STREET = "#a9cf94";
const MAIN_STREET = "#79b45f";
const HIGHWAY = "#5d9e47";
const LABEL = "#57504a";

function recolor({ id, type }) {
  if (type === "background") return { "background-color": LAND };
  if (type === "fill") {
    if (id === "water") return { "fill-color": "#bcdff0" };
    if (id === "park" || id === "landcover_wood") return { "fill-color": "#a5d088", "fill-opacity": 0.8 };
    if (id === "building") return { "fill-color": "#eadfc9", "fill-outline-color": "#e2d4b8" };
    if (id === "landuse_residential") return { "fill-color": "#efe5d2" };
    return {};
  }
  if (type === "line") {
    if (id === "waterway") return { "line-color": "#bcdff0" };
    if (id.includes("casing")) return { "line-color": LAND };
    if (id.includes("railway")) return { "line-color": "#e2ae62" };
    if (id.includes("motorway")) return { "line-color": HIGHWAY };
    if (id.includes("major")) return { "line-color": MAIN_STREET };
    if (/highway|road/.test(id)) return { "line-color": STREET };
    if (id.startsWith("boundary")) return { "line-color": "#c9b594" };
    return {};
  }
  if (type === "symbol" && !id.includes("shield")) {
    return { "text-color": /water/.test(id) ? "#2b6f8a" : LABEL, "text-halo-color": LAND };
  }
  return {};
}

export async function loadMapStyle() {
  const response = await fetch(STYLE_URL);
  if (!response.ok) throw new Error("The map couldn't be loaded.");
  const style = await response.json();
  style.layers = style.layers.map((layer) => ({ ...layer, paint: { ...layer.paint, ...recolor(layer) } }));
  return style;
}

const WALKING_METERS_PER_MINUTE = 80;

/** A circle on the map around [lng, lat], as far as you can walk in that many minutes. */
export function walkingRing([lng, lat], minutes) {
  const degrees = (minutes * WALKING_METERS_PER_MINUTE) / 111320;
  const points = Array.from({ length: 73 }, (_, i) => {
    const angle = (i * Math.PI) / 36;
    return [lng + (degrees * Math.sin(angle)) / Math.cos((lat * Math.PI) / 180), lat + degrees * Math.cos(angle)];
  });
  return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: points } };
}
