import "server-only";

/**
 * Configuración del asistente leída del entorno en cada solicitud
 * (así un cambio de variable en Vercel no requiere tocar código).
 * Ningún valor de acá se envía al cliente salvo `turnstileSiteKey`, que es pública.
 */

const int = (value: string | undefined, fallback: number, min: number, max: number) => {
  const n = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

export interface ChatConfig {
  enabled: boolean;
  groqApiKey?: string;
  model: string;
  appVersion: string;
  rateLimit: number;
  rateWindowSeconds: number;
  dailyRequestLimit: number;
  maxOutputTokens: number;
  /** Mensajes previos (usuario + asistente) que se envían al modelo. */
  maxHistory: number;
  timeoutMs: number;
  upstashUrl?: string;
  upstashToken?: string;
  /** true en un despliegue (Vercel o `next start`): exige un rate limiter persistente. */
  requirePersistentStore: boolean;
  turnstileSiteKey?: string;
  turnstileSecretKey?: string;
  /** Cantidad de bloqueos por abuso antes de pedir CAPTCHA (si Turnstile está configurado). */
  captchaAfterStrikes: number;
  /** Orígenes extra permitidos además del propio host (separados por coma). */
  allowedOrigins: string[];
  /** Registro de consultas (ask-luca:logs:*). */
  logEnabled: boolean;
  logRetentionDays: number;
  logMaxEntries: number;
}

export function getChatConfig(env: NodeJS.ProcessEnv = process.env): ChatConfig {
  const isDeploy = env.VERCEL === "1" || (env.NODE_ENV === "production" && env.CHAT_ALLOW_MEMORY_STORE !== "true");
  return {
    enabled: (env.CHAT_ENABLED ?? "true").toLowerCase() !== "false",
    groqApiKey: env.GROQ_API_KEY || undefined,
    model: env.GROQ_MODEL || "openai/gpt-oss-20b",
    appVersion: /^[a-f0-9]{7,40}$/i.test(env.VERCEL_GIT_COMMIT_SHA ?? "") ? env.VERCEL_GIT_COMMIT_SHA! : "local",
    rateLimit: int(env.CHAT_RATE_LIMIT, 10, 1, 1000),
    rateWindowSeconds: int(env.CHAT_RATE_WINDOW_SECONDS, 600, 10, 86_400),
    dailyRequestLimit: int(env.CHAT_DAILY_REQUEST_LIMIT, 300, 1, 1_000_000),
    maxOutputTokens: int(env.CHAT_MAX_OUTPUT_TOKENS, 500, 64, 4000),
    maxHistory: int(env.CHAT_MAX_HISTORY, 8, 0, 20),
    timeoutMs: int(env.CHAT_TIMEOUT_MS, 20_000, 2000, 60_000),
    upstashUrl: env.UPSTASH_REDIS_REST_URL || undefined,
    upstashToken: env.UPSTASH_REDIS_REST_TOKEN || undefined,
    requirePersistentStore: isDeploy,
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || undefined,
    turnstileSecretKey: env.TURNSTILE_SECRET_KEY || undefined,
    captchaAfterStrikes: int(env.CHAT_CAPTCHA_AFTER_STRIKES, 3, 1, 100),
    allowedOrigins: (env.CHAT_ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    logEnabled: (env.CHAT_LOG_ENABLED ?? "true").toLowerCase() !== "false",
    logRetentionDays: int(env.CHAT_LOG_RETENTION_DAYS, 90, 1, 365),
    logMaxEntries: int(env.CHAT_LOG_MAX_ENTRIES, 5000, 100, 50_000),
  };
}

/** Solo indica si mostrar el widget (se usa al renderizar la página). */
export const chatEnabled = () => (process.env.CHAT_ENABLED ?? "true").toLowerCase() !== "false";
