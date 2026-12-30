import Image from "next/image";
import { API_BASE_URL } from "@/lib/api";
import { coverUrl } from "@/lib/categories";

/** The event's own image, or its category's cover. "sizes" says how wide it is shown. */
export default function EventBanner({ category, bannerId, previewUrl, sizes = "(min-width: 1024px) 400px, 100vw", className = "" }) {
  const own = previewUrl || (bannerId ? `${API_BASE_URL}/banners/${bannerId}` : null);
  return (
    <div className={`relative overflow-hidden bg-ink-200 ${className}`}>
      {own ? (
        // Uploads are already resized, so next/image adds nothing here
        // eslint-disable-next-line @next/next/no-img-element
        <img src={own} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Image src={coverUrl(category)} alt="" fill sizes={sizes} className="object-cover" />
      )}
    </div>
  );
}
