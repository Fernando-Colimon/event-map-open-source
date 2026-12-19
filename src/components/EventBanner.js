import { API_BASE_URL } from "@/lib/api";
import { getCategory } from "@/lib/categories";

/** The event's own image, or a default banner based on its category. */
export default function EventBanner({ category, bannerId, previewUrl, className = "" }) {
  const { icon: Icon, gradient } = getCategory(category);
  const src = previewUrl || (bannerId ? `${API_BASE_URL}/banners/${bannerId}` : null);

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
      {src ? (
        // Banners are already resized before upload, so next/image adds nothing here
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <>
          <Icon aria-hidden size={150} strokeWidth={1.2} className="absolute -right-5 -top-5 text-white/15" />
          <Icon aria-hidden size={34} className="absolute left-5 top-5 text-white/90" />
        </>
      )}
    </div>
  );
}
