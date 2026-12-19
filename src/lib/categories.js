import { Camera, Dumbbell, Music, Palette, Sparkles, TreePine, Users, Utensils } from "lucide-react";

// Keep the labels in sync with EventCategory in api/schemas.py.
// "gradient" and "icon" make up the default banner of events without an image.
export const categories = [
  { label: "Outdoor", icon: TreePine, gradient: "from-[#2ecc71] to-[#1b7a43]" },
  { label: "Music", icon: Music, gradient: "from-[#9b59b6] to-[#5b2c83]" },
  { label: "Food", icon: Utensils, gradient: "from-[#e74c3c] to-[#a93226]" },
  { label: "Sports", icon: Dumbbell, gradient: "from-[#3498db] to-[#1f618d]" },
  { label: "Art", icon: Palette, gradient: "from-[#ec5f94] to-[#a3265b]" },
  { label: "Social", icon: Users, gradient: "from-[#ff6b35] to-[#c2410c]" },
  { label: "Photo", icon: Camera, gradient: "from-[#48647f] to-[#22313f]" },
  { label: "Other", icon: Sparkles, gradient: "from-[#f5a623] to-[#b9770e]" },
];

export function getCategory(label) {
  return categories.find((category) => category.label === label) ?? categories[categories.length - 1];
}
