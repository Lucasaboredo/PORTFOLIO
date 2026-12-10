import type { Locale, Localized, LocalizedList } from "@/types";
import { techTermsEn } from "@/data/technologies";

/** Devuelve el texto en el idioma actual. */
export function l(value: Localized | undefined, locale: Locale | string): string {
  if (!value) return "";
  return value[(locale as Locale) ?? "es"] || value.es;
}

export function ll(value: LocalizedList | undefined, locale: Locale | string): string[] {
  if (!value) return [];
  const list = value[(locale as Locale) ?? "es"];
  return list && list.length ? list : value.es;
}

/** Traduce términos técnicos escritos en español en los datos. */
export function techLabel(term: string, locale: Locale | string): string {
  return locale === "en" ? (techTermsEn[term] ?? term) : term;
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

export function formatCoords(lat: number, lng: number) {
  const f = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}°${v >= 0 ? pos : neg}`;
  return `${f(lat, "N", "S")} ${f(lng, "E", "W")}`;
}

/** Ordinal localizado: 1 → 1.º / 1st */
export function ordinal(rank: string, locale: string) {
  if (locale === "es") return { n: rank, s: ".º" };
  const n = Number(rank);
  const s = n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th";
  return { n: rank, s };
}


/** "2025-08" → "ago. 2025" / "Aug 2025"; "2025-08-18" → "18 ago. 2025". */
export function formatDate(iso: string | undefined, locale: string): string | undefined {
  if (!iso) return undefined;
  const [y, m, d] = iso.split("-").map(Number);
  if (!m) return String(y);
  const date = new Date(Date.UTC(y, m - 1, d || 1));
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-AR", {
    day: d ? "numeric" : undefined,
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
