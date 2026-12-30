const escapeText = (text) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const stamp = (value) => value.slice(0, 19).replace(/[-:]/g, "");

/** Save an event as a file that phone and computer calendars can open. */
export function downloadCalendarFile(event) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Loop//Events//EN",
    "BEGIN:VEVENT",
    `UID:loop-event-${event.id}`,
    `DTSTAMP:${stamp(new Date().toISOString())}Z`,
    `DTSTART:${stamp(event.start_time)}`,
    `DTEND:${stamp(event.end_time)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `LOCATION:${escapeText(event.location_name)}`,
    ...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "event"}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
