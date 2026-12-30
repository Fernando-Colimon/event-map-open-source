// Labels for schemas.EventVisibility in the API.
export const visibilities = [
  { value: "public", label: "Everyone", hint: "Anyone on Loop can find it on the map." },
  { value: "friends", label: "Friends", hint: "Only your Loop friends can see it." },
  { value: "invite_only", label: "Invite only", hint: "Only friends you invite, once they accept." },
  { value: "private", label: "Only me", hint: "Nobody else can see it." },
];

export const visibilityLabel = (value) => visibilities.find((option) => option.value === value)?.label ?? value;

export const hasEnded = (event) => new Date(event.end_time) < new Date();

export const formatDate = (value) => new Date(value).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
export const formatTime = (value) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** Split events, already sorted by start time, into Today, Next 7 days and Later. */
export function groupByWhen(events) {
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const nextWeek = new Date(midnight);
  nextWeek.setDate(nextWeek.getDate() + 6);
  const groups = [
    { label: "Today", events: events.filter((event) => new Date(event.start_time) < midnight) },
    { label: "Next 7 days", events: events.filter((event) => new Date(event.start_time) >= midnight && new Date(event.start_time) < nextWeek) },
    { label: "Later", events: events.filter((event) => new Date(event.start_time) >= nextWeek) },
  ];
  return groups.filter((group) => group.events.length > 0);
}
