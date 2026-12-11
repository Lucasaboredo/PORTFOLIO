import "server-only";

/**
 * Registro de consultas de Ask Luca (para saber qué preguntan los visitantes).
 * ------------------------------------------------------------------
 * Claves en Upstash, separadas de las del rate limiting (`askluca:*`):
 *   ask-luca:logs:all              ZSET  score = epoch ms, miembro = registro JSON
 *                                         (recortado por antigüedad y por cantidad)
 *   ask-luca:logs:day:YYYY-MM-DD   LIST  registros del día, el más nuevo primero
 *   ask-luca:logs:session:<id>     LIST  registros de una sesión anónima
 *
 * Nunca se guardan la IP, el user agent, la cookie ni credenciales. La sesión es
 * un hash del identificador aleatorio de la cookie. En la pregunta y la respuesta
 * se enmascaran emails, teléfonos y números largos (tarjetas, documentos).
 * Un error al registrar nunca interrumpe el chat.
 */

export const LOG_PREFIX = "ask-luca:logs";

export type ChatLogStatus = "answered" | "rejected" | "no_context" | "error";

export interface ChatLogEntry {
  id: string;
  /** Fecha y hora ISO (UTC). */
  ts: string;
  /** Día UTC (YYYY-MM-DD). */
  day: string;
  /** Sesión anónima (hash). */
  session: string;
  /** Idioma detectado de la pregunta y el de la página. */
  lang: "es" | "en";
  pageLocale: "es" | "en";
  /** Número de pregunta dentro de la conversación (1 = primera). */
  turn: number;
  question: string;
  answer: string;
  status: ChatLogStatus;
  /** Intención detectada por la guardia temática (o el código de error). */
  intent: string;
  error?: string;
  model?: string;
  /** Milisegundos hasta el primer fragmento y hasta terminar. */
  firstTokenMs?: number;
  latencyMs: number;
  tokens?: { prompt: number; completion: number; total: number };
}

export interface ChatLogOptions {
  retentionDays: number;
  maxEntries: number;
  maxPerDay: number;
  maxPerSession: number;
}

const MAX_QUESTION = 1000;
const MAX_ANSWER = 4000;

/** Enmascara datos personales que un visitante pudiera escribir. */
export function redact(text: string) {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/(?:\+?\d[\s.-]?){9,}\d/g, "[número]")
    .replace(/\b(?:sk|gsk|pk|ghp|xox[abp])[-_][A-Za-z0-9_-]{8,}/g, "[clave]");
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max)}…` : text);

export function cleanText(text: string, kind: "question" | "answer") {
  return clip(redact(text.trim()), kind === "question" ? MAX_QUESTION : MAX_ANSWER);
}
