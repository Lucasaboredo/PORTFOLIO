import { normalizeUrl } from "./knowledge-urls";

/**
 * Saneo de la respuesta del modelo mientras se transmite.
 * ------------------------------------------------------------------
 * - Los enlaces (markdown o URLs sueltas) que no están en la base
 *   autorizada se reemplazan por su texto: el modelo no puede inventar URLs.
 * - Los correos que no son públicos se quitan.
 * - Se quita HTML crudo.
 * - Si aparece la marca canario del system prompt o algo con forma de
 *   clave, se corta la respuesta (filtración de instrucciones).
 * El texto se retiene solo lo necesario para no partir un enlace a la mitad.
 */

const MD_LINK = /\[([^\]\n]{0,200})\]\(([^)\s]{0,500})\)/g;
const BARE_URL = /\bhttps?:\/\/[^\s<>()\]]+/g;
const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const HTML_TAG = /<\/?[a-z][^>]{0,200}>/gi;
const SECRET = /\b(gsk_[A-Za-z0-9]{16,}|sk-[A-Za-z0-9_-]{20,}|AX[A-Za-z0-9_-]{30,})\b/;

export interface SanitizeOptions {
  allowed: Set<string>;
  allowedEmails?: string[];
  /** Cadenas que nunca pueden aparecer (canario, valores de variables de entorno). */
  forbidden?: string[];
}

export class LeakDetectedError extends Error {
  constructor() {
    super("Response blocked: possible leak of internal instructions or secrets");
  }
}

const stripTrailingPunct = (url: string) => {
  const m = url.match(/[.,;:!?'"»”]+$/);
  return m ? { url: url.slice(0, -m[0].length), tail: m[0] } : { url, tail: "" };
};

/**
 * Resuelve un ancla relativa ("#sobre-mi") contra las rutas verificadas
 * ("/#sobre-mi" o "/es#sobre-mi"). Devuelve null si no corresponde a ninguna.
 */
export function resolveAnchor(href: string, allowed: Set<string>): string | null {
  if (!/^#[\w-]+$/.test(href)) return null;
  for (const base of ["/", "/es"]) {
    if (allowed.has(normalizeUrl(base + href))) return base + href;
  }
  return null;
}

export function isAllowedHref(href: string, allowed: Set<string>): boolean {
  if (href.startsWith("/")) return allowed.has(normalizeUrl(href));
  if (!/^https:\/\//i.test(href) && !/^mailto:/i.test(href)) return false;
  return allowed.has(normalizeUrl(href));
}

/** Sanea un texto completo (sin estado). */
export function sanitizeText(text: string, opts: SanitizeOptions): string {
  for (const f of opts.forbidden ?? []) {
    if (f && f.length >= 8 && text.includes(f)) throw new LeakDetectedError();
  }
  if (SECRET.test(text)) throw new LeakDetectedError();

  const placeholders: string[] = [];
  // El modelo a veces deja espacios o saltos dentro de "( … )": se normalizan para que el
  // enlace se valide (y se muestre) como enlace y no quede como texto crudo.
  let out = text.replace(HTML_TAG, "").replace(/\]\(\s+([^\s)]{0,500})\s*\)/g, "]($1)");
  out = out.replace(MD_LINK, (_m, label: string, href: string) => {
    // Groq sometimes puts the verified path in the label and leaves the target empty.
    const destination = href || label.trim();
    const target = isAllowedHref(destination, opts.allowed) ? destination : resolveAnchor(destination, opts.allowed);
    if (target) {
      placeholders.push(`[${label}](${target})`);
      return `\u0000${placeholders.length - 1}\u0000`;
    }
    // Un enlace descartado cuyo texto es solo la dirección no aporta nada.
    return /^(#|\/|https?:)/i.test(label.trim()) ? "" : label;
  });
  out = out.replace(BARE_URL, (raw) => {
    const { url, tail } = stripTrailingPunct(raw);
    if (isAllowedHref(url, opts.allowed)) {
      placeholders.push(url);
      return `\u0000${placeholders.length - 1}\u0000${tail}`;
    }
    return tail;
  });
  const emails = new Set((opts.allowedEmails ?? []).map((e) => e.toLowerCase()));
  out = out.replace(EMAIL, (e) => (emails.has(e.toLowerCase()) ? e : ""));
  return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => placeholders[Number(i)]);
}

/**
 * Saneo incremental: `push` devuelve lo que ya se puede emitir sin riesgo
 * de cortar un enlace; `flush` emite el resto al final.
 */
export function createStreamSanitizer(opts: SanitizeOptions) {
  let buffer = "";
  const HOLD_MAX = 600;

  /** Cantidad de caracteres que se pueden emitir: hasta el último espacio, sin partir un enlace markdown. */
  const safeCut = (text: string): number => {
    let cut = Math.max(text.lastIndexOf(" "), text.lastIndexOf("\n")) + 1;
    if (cut <= 0) return 0;
    const open = text.lastIndexOf("[");
    if (open >= 0 && open < cut) {
      const rest = text.slice(open);
      const link = rest.match(/^\[[^\]\n]{0,200}\]\(\s*[^)\s]{0,500}\s*\)/);
      if (link) {
        if (open + link[0].length > cut) cut = open;
      } else if (/^\[[^\]\n]{0,200}(\]\(\s*[^)\s]{0,500}\s*)?$/.test(rest) && rest.length < HOLD_MAX) {
        // Todavía puede completarse como enlace (aun con un salto tras "("): se retiene desde el corchete.
        cut = open;
      }
    }
    return cut;
  };

  return {
    push(chunk: string): string {
      buffer += chunk;
      let cut = safeCut(buffer);
      if (cut <= 0 && buffer.length > HOLD_MAX) cut = buffer.length;
      if (cut <= 0) return "";
      const ready = buffer.slice(0, cut);
      buffer = buffer.slice(cut);
      return sanitizeText(ready, opts);
    },
    flush(): string {
      const rest = buffer;
      buffer = "";
      return rest ? sanitizeText(rest, opts) : "";
    },
  };
}
