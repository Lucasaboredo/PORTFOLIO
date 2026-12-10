import type { ExternalLink, LinkKind, LinkedInPost } from "@/types";

/**
 * Fecha de una publicación de LinkedIn a partir de su id de actividad.
 * Los primeros 41 bits del id son el timestamp en milisegundos, así que la
 * fecha no se escribe a mano: se deriva de la URL exacta de la publicación.
 * Devuelve YYYY-MM-DD o undefined si la URL no trae un id.
 */
export function linkedinPostDate(url: string): string | undefined {
  const m = url.match(/activity[-:](\d{19})/);
  if (!m) return undefined;
  const ms = Number(BigInt(m[1]) >> BigInt(22));
  return new Date(ms).toISOString().slice(0, 10);
}

/** La publicación principal (marcada como primary, o la primera). */
export function primaryPost(posts?: LinkedInPost[]): LinkedInPost | undefined {
  if (!posts || posts.length === 0) return undefined;
  return posts.find((p) => p.primary) ?? posts[0];
}

/** Primer enlace de un tipo (repo, demo, official…). */
export function linkOf(links: ExternalLink[] | undefined, kind: LinkKind): ExternalLink | undefined {
  return links?.find((l) => l.kind === kind);
}

/** Orden en que se muestran los botones: lo más útil primero. */
export const LINK_ORDER: LinkKind[] = [
  "linkedin",
  "repo",
  "demo",
  "official",
  "recognition",
  "credential",
  "video",
  "site",
  "press",
  "other",
];

export function sortLinks<T extends { kind?: LinkKind }>(links: T[]): T[] {
  return [...links].sort((a, b) => LINK_ORDER.indexOf(a.kind ?? "other") - LINK_ORDER.indexOf(b.kind ?? "other"));
}
