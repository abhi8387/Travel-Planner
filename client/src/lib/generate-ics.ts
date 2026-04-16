import type { Itinerary } from "@/types";

/**
 * Parse a time string like "09:00 AM - 11:00 AM" into start/end hours+minutes.
 */
function parseTimeRange(time: string): { startH: number; startM: number; endH: number; endM: number } | null {
  const match = time.match(
    /(\d{1,2}):(\d{2})\s*(AM|PM)\s*[-–]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i
  );
  if (!match) return null;

  let startH = parseInt(match[1]);
  const startM = parseInt(match[2]);
  const startAP = match[3].toUpperCase();
  let endH = parseInt(match[4]);
  const endM = parseInt(match[5]);
  const endAP = match[6].toUpperCase();

  if (startAP === "PM" && startH !== 12) startH += 12;
  if (startAP === "AM" && startH === 12) startH = 0;
  if (endAP === "PM" && endH !== 12) endH += 12;
  if (endAP === "AM" && endH === 12) endH = 0;

  return { startH, startM, endH, endM };
}

function formatICSDate(dateStr: string, hours: number, minutes: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setHours(hours, minutes, 0, 0);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function generateICS(itinerary: Itinerary): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Smart Travel Planner//EN",
    `X-WR-CALNAME:${escapeICS(itinerary.resolvedLocation)} Trip`,
  ];

  for (const day of itinerary.days) {
    for (const activity of day.activities) {
      const parsed = parseTimeRange(activity.time);
      if (!parsed) continue;

      const dtStart = formatICSDate(day.date, parsed.startH, parsed.startM);
      const dtEnd = formatICSDate(day.date, parsed.endH, parsed.endM);
      const uid = `${day.date}-${activity.name.replace(/\s+/g, "-").toLowerCase()}@smarttravelplanner`;

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${uid}`);
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
      lines.push(`SUMMARY:${escapeICS(activity.name)}`);
      lines.push(`DESCRIPTION:${escapeICS(activity.description)} | ${activity.category} | ${activity.costEstimate}`);
      lines.push(`GEO:${activity.latitude};${activity.longitude}`);
      lines.push("END:VEVENT");
    }
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadICS(itinerary: Itinerary) {
  const ics = generateICS(itinerary);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${itinerary.resolvedLocation.replace(/\s+/g, "-").toLowerCase()}-trip.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
