import { format, formatDistanceToNow, parseISO } from "date-fns";
import { nl } from "date-fns/locale";

export function fmtDate(value: string | Date, pattern = "d MMM yyyy"): string {
  const d = typeof value === "string" ? parseISO(value) : value;
  return format(d, pattern, { locale: nl });
}

export function fmtDateLong(value: string | Date): string {
  return fmtDate(value, "EEEE d MMMM yyyy");
}

export function fmtRelative(value: string | Date): string {
  const d = typeof value === "string" ? parseISO(value) : value;
  return formatDistanceToNow(d, { locale: nl, addSuffix: true });
}

export function isPast(value: string | Date | null | undefined): boolean {
  if (!value) return false;
  const d = typeof value === "string" ? parseISO(value) : value;
  return d.getTime() < Date.now();
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}
