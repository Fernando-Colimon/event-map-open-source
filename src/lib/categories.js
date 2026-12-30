// Keep the labels in sync with EventCategory in api/schemas.py.
// "icon" is a key of src/lib/icons.js. "color" and "shape" make the map sticker,
// The default event image is public/event-covers/<label in lowercase>.webp.
export const categories = [
  { label: "Outdoor", icon: "tree", color: "#4d8a31", shape: "scallop" },
  { label: "Music", icon: "music", color: "#8f1f7c", shape: "square" },
  { label: "Food", icon: "food", color: "#d93a3a", shape: "ring" },
  { label: "Sports", icon: "trophy", color: "#0f47db", shape: "ring" },
  { label: "Art", icon: "art", color: "#d0387f", shape: "scallop" },
  { label: "Social", icon: "party", color: "#1d6b57", shape: "square" },
  { label: "Photo", icon: "camera", color: "#0e7490", shape: "ring" },
  { label: "Other", icon: "sparkles", color: "#7a5a3e", shape: "scallop" },
];

export function getCategory(label) {
  return categories.find((category) => category.label === label) ?? categories[categories.length - 1];
}

export const coverUrl = (label) => `/event-covers/${getCategory(label).label.toLowerCase()}.webp`;
