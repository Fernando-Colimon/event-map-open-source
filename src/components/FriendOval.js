const COLORS = ["#0f47db", "#4d8a31", "#d93a3a", "#8f1f7c", "#0e7490", "#7a5a3e"];

/** A friend's initial in an oval, until profile pictures exist. */
export default function FriendOval({ id, name, className = "h-20 w-16 text-2xl" }) {
  return (
    <span aria-hidden className={`wide grid shrink-0 place-items-center rounded-full font-extrabold text-white ${className}`} style={{ backgroundColor: COLORS[id % COLORS.length] }}>
      {name[0].toUpperCase()}
    </span>
  );
}
