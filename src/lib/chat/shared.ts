/**
 * Ask Luca — tipos y constantes compartidos entre el servidor y el cliente.
 * Este archivo no puede importar nada del servidor (ni datos, ni claves).
 */

export type ChatLocale = "es" | "en";

export type ChatRole = "user" | "assistant";

export interface ChatTurn {
  role: ChatRole;
  content: string;
  /** Server-issued receipt for a completed assistant turn. */
  memory?: string;
}

/** Clasificación de la consulta que hace la guardia temática del backend. */
export type ChatIntent =
  | "related"
  | "follow_up"
  | "ambiguous"
  | "greeting"
  | "out_of_scope"
  | "private"
  | "injection";

/** Enlace verificado que el asistente ofrece debajo de la respuesta. */
export interface ChatLink {
  label: string;
  href: string;
  /** true = página del portfolio; false = sitio externo. */
  internal: boolean;
}

/**
 * Eventos del stream (NDJSON: un objeto JSON por línea).
 * - meta: intención detectada, enlaces verificados y preguntas sugeridas.
 * - delta: fragmento de texto de la respuesta (ya saneado).
 * - done: la respuesta terminó.
 * - error: la respuesta se interrumpió (el texto parcial sigue siendo válido).
 */
export type ChatStreamEvent =
  | { type: "meta"; intent: ChatIntent; links: ChatLink[]; suggestions: string[] }
  | { type: "delta"; text: string }
  | { type: "done"; memory?: string }
  | { type: "error"; code: ChatStreamErrorCode };

export type ChatStreamErrorCode = "interrupted" | "timeout" | "upstream" | "blocked";

/** Errores que el endpoint devuelve como JSON antes de empezar a responder. */
export type ChatHttpErrorCode =
  | "disabled"
  | "not_configured"
  | "bad_request"
  | "too_large"
  | "forbidden"
  | "captcha_required"
  | "captcha_failed"
  | "rate_limited"
  | "daily_limit"
  | "busy"
  | "upstream"
  | "timeout";

export interface ChatHttpError {
  error: ChatHttpErrorCode;
  /** Segundos hasta poder reintentar (429). */
  retryAfter?: number;
  /** Site key pública de Turnstile cuando se requiere CAPTCHA. */
  siteKey?: string;
}

/** Límites que también usa el cliente para guiar al usuario (el servidor los vuelve a aplicar). */
export const CHAT_MAX_MESSAGE_CHARS = 500;
export const CHAT_ASSISTANT_MEMORY_CHARS = 1600;
export const CHAT_HEADER = "x-ask-luca";
export const CHAT_OPEN_EVENT = "askluca:open";
