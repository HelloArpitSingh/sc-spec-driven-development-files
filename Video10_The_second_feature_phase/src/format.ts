import { parseAppointmentTime } from "./db/queries.js";

/** Human-readable appointment time, e.g. "Mon 10 Dec 2026, 14:30". Falls back to the raw value. */
export function formatAppointmentTime(value: string): string {
  const d = parseAppointmentTime(value);
  if (!d) return value;
  return d.toLocaleString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
