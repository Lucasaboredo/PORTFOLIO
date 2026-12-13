import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { Groq, streamCompletion, type ModelChunk } from "./groq";
import { getChatConfig, type ChatConfig } from "./config";
import { getAllowedUrls, getEntityTerms, getKnowledge, type KnowledgeRecord } from "./knowledge";
import { conversationContext, formatContext, retrieve } from "./retrieval";
import { CANNED, classify, detectLanguage, isThanks, safeConversationHistory } from "./scope-guard";
import { createStreamSanitizer, LeakDetectedError } from "./sanitize";
import { buildSystemPrompt, PROMPT_CANARY } from "./system-prompt";
import { getChatStore, today, type ChatStore } from "./rate-limit";
import { chatRequestSchema, MAX_BODY_BYTES, trimHistory } from "./validation";
import { nextSuggestions } from "./suggestions";
import { cleanText, type ChatLogEntry, type ChatLogStatus } from "./chat-log";
import {
  CHAT_HEADER,
  type ChatHttpError,
  type ChatIntent,
  type ChatLink,
  type ChatLocale,
  type ChatStreamErrorCode,
  type ChatStreamEvent,
  type ChatTurn,
} from "./shared";
import { socialLinks } from "@/data/social-links";

/**
 * Núcleo del endpoint POST /api/chat.
 * Orden de los controles (todos en el servidor):
 *  1. interruptor y configuración  2. origen, cabecera y tamaño
 *  3. esquema Zod y campo trampa   4. CAPTCHA si hubo abuso
 *  5. rate limit por IP y sesión   6. guardia temática
 *  7. límite diario global         8. Groq con timeout
 *  9. saneo del stream (enlaces autorizados, filtraciones)
 */

export interface ChatDeps {
  config?: ChatConfig;
  store?: ChatStore | null;
  stream?: typeof streamCompletion;
  verifyCaptcha?: (token: string, ip: string, secret: string) => Promise<boolean>;
  now?: () => Date;
}

const SID_COOKIE = "askluca_sid";
const encoder = new TextEncoder();

const json = (status: number, body: ChatHttpError, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

const hashId = (value: string) => createHash("sha256").update(`askluca:${value}`).digest("hex").slice(0, 32);

function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
}

function readSid(req: Request) {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${SID_COOKIE}=([0-9a-f-]{36})`));
  return m?.[1];
}

function originAllowed(req: Request, config: ChatConfig) {
  const origin = req.headers.get("origin");
  if (!origin) return !config.requirePersistentStore; // los navegadores siempre envían Origin en un POST
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const own = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (own && host === own) return true;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site && host === new URL(site).host) return true;
  return config.allowedOrigins.some((o) => {
    try {
      return new URL(o).host === host;
    } catch {
      return false;
    }
  });
}

async function readBody(req: Request): Promise<string | null> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return null;
  const text = await req.text();
  return new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES ? null : text;
}

async function verifyTurnstile(token: string, ip: string, secret: string) {
  try {
    const body = new URLSearchParams({ secret, response: token, remoteip: ip });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/** Enlaces para mostrar debajo de la respuesta: el interno primero y los externos clave. */
function pickLinks(records: KnowledgeRecord[], max = 4): ChatLink[] {
  const out: ChatLink[] = [];
  const seen = new Set<string>();
  for (const r of records.slice(0, 2)) {
    for (const link of r.links.slice(0, 3)) {
      if (seen.has(link.href)) continue;
      seen.add(link.href);
      out.push(link);
      if (out.length >= max) return out;
    }
  }
  return out;
}

const contactLinks = (): ChatLink[] => [
  { label: "LinkedIn", href: socialLinks.linkedin.href, internal: false },
  { label: "GitHub", href: socialLinks.github.href, internal: false },
];

function ndjson(events: AsyncIterable<ChatStreamEvent> | ChatStreamEvent[], onCancel?: () => void) {
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const e of events) controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      } finally {
        controller.close();
      }
    },
    cancel() {
      onCancel?.();
    },
  });
  return stream;
}

const streamHeaders = (extra: Record<string, string>) => ({
  "content-type": "application/x-ndjson; charset=utf-8",
  "cache-control": "no-store, no-transform",
  "x-content-type-options": "nosniff",
  ...extra,
});

function cannedResponse(intent: ChatIntent, text: string, links: ChatLink[], suggestions: string[], headers: Record<string, string>) {
  const events: ChatStreamEvent[] = [
    { type: "meta", intent, links, suggestions },
    { type: "delta", text },
    { type: "done" },
  ];
  return new Response(ndjson(events), { status: 200, headers: streamHeaders(headers) });
}

const secondsUntil = (ms: number, now: number) => Math.max(1, Math.ceil((ms - now) / 1000));

/** Sesión anónima para el registro: un hash propio, distinto del usado en el rate limiting. */
const logSession = (sid: string) => createHash("sha256").update(`ask-luca:log:${sid}`).digest("hex").slice(0, 16);

/** Espera el registro como mucho 1,5 s: nunca demora ni rompe el chat. */
async function safeLog(store: ChatStore, entry: ChatLogEntry, config: ChatConfig) {
  if (!config.logEnabled) return;
  try {
    await Promise.race([
      store.log(entry, {
        retentionDays: config.logRetentionDays,
        maxEntries: config.logMaxEntries,
        maxPerDay: 1000,
        maxPerSession: 100,
      }),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);
  } catch {
    /* el registro es opcional */
  }
}

export async function handleChat(req: Request, deps: ChatDeps = {}): Promise<Response> {
  const config = deps.config ?? getChatConfig();
  const now = deps.now ?? (() => new Date());
  const startedAt = Date.now();

  if (!config.enabled) return json(503, { error: "disabled" });
  if (!config.groqApiKey) return json(503, { error: "not_configured" });
  const store = deps.store === undefined ? getChatStore(config) : deps.store;
  if (!store) return json(503, { error: "not_configured" });

  if (!originAllowed(req, config) || req.headers.get(CHAT_HEADER) !== "1") return json(403, { error: "forbidden" });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json(415, { error: "bad_request" });

  const raw = await readBody(req);
  if (raw === null) return json(413, { error: "too_large" });

  let parsed;
  try {
    parsed = chatRequestSchema.safeParse(JSON.parse(raw));
  } catch {
    return json(400, { error: "bad_request" });
  }
  if (!parsed.success) return json(400, { error: "bad_request" });
  const body = parsed.data;

  const day = today(now());
  const ipKey = hashId(clientIp(req));
  let sid = readSid(req);
  const headers: Record<string, string> = {};
  if (!sid) {
    sid = randomUUID();
    const secure = config.requirePersistentStore ? "; Secure" : "";
    headers["set-cookie"] = `${SID_COOKIE}=${sid}; Path=/api/chat; HttpOnly; SameSite=Strict; Max-Age=86400${secure}`;
  }

  try {
    await store.metric(day, { requests: 1 });

    // Campo trampa: solo un bot lo completa.
    if (body.website) {
      await store.addStrike(ipKey);
      await store.metric(day, { bot_blocked: 1 });
      return json(400, { error: "bad_request" });
    }

    // CAPTCHA adaptativo: solo después de varios bloqueos y si Turnstile está configurado.
    if (config.turnstileSecretKey && config.turnstileSiteKey) {
      const strikes = await store.strikes(ipKey);
      if (strikes >= config.captchaAfterStrikes && !(await store.isHuman(ipKey))) {
        if (!body.captchaToken) {
          await store.metric(day, { captcha_required: 1 });
          return json(403, { error: "captcha_required", siteKey: config.turnstileSiteKey });
        }
        const verify = deps.verifyCaptcha ?? verifyTurnstile;
        if (!(await verify(body.captchaToken, clientIp(req), config.turnstileSecretKey))) {
          return json(403, { error: "captcha_failed", siteKey: config.turnstileSiteKey });
        }
        await store.markHuman(ipKey, 3600);
      }
    }

    const [byIp, bySid] = await Promise.all([
      store.limit(`ip:${ipKey}`, config.rateLimit, config.rateWindowSeconds),
      store.limit(`sid:${hashId(sid)}`, config.rateLimit, config.rateWindowSeconds),
    ]);
    if (!byIp.success || !bySid.success) {
      await store.addStrike(ipKey);
      await store.metric(day, { rate_limited: 1 });
      const reset = Math.max(byIp.success ? 0 : byIp.reset, bySid.success ? 0 : bySid.reset);
      const retryAfter = secondsUntil(reset, now().getTime());
      return json(429, { error: "rate_limited", retryAfter }, { "retry-after": String(retryAfter) });
    }

    /* ---------------- Guardia temática ---------------- */
    const { history: previous, question } = trimHistory(body.messages as ChatTurn[], config.maxHistory);
    const history = safeConversationHistory(previous);
    const previousUser = history.findLast((m) => m.role === "user");
    const lang: ChatLocale = detectLanguage(question, previousUser ? detectLanguage(previousUser.content, body.locale) : body.locale);
    const records = getKnowledge(lang);
    const asked = body.messages.filter((m) => m.role === "user").map((m) => m.content);
    const first = retrieve(question, records);
    const guard = classify({ message: question, history, retrievalScore: first.topScore, grounded: first.grounded, entities: getEntityTerms() });

    // Registro de la consulta (sin IP ni datos personales).
    const at = now();
    const logBase = {
      id: randomUUID(),
      ts: at.toISOString(),
      day: today(at),
      session: logSession(sid),
      lang,
      pageLocale: body.locale,
      turn: asked.length,
      question: cleanText(question, "question"),
    };
    const record = (status: ChatLogStatus, intent: string, answer: string, extra: Partial<ChatLogEntry> = {}) =>
      safeLog(store!, { ...logBase, status, intent, answer: cleanText(answer, "answer"), latencyMs: Date.now() - startedAt, ...extra }, config);

    if (!guard.allowed) {
      await store.metric(day, { [`canned_${guard.intent}`]: 1 });
      const intent = guard.intent as Exclude<ChatIntent, "related" | "follow_up">;
      const text = intent === "greeting" && isThanks(question) ? CANNED.thanks[lang] : CANNED[intent][lang];
      const links = intent === "private" || intent === "injection" ? contactLinks() : [];
      await record(intent === "greeting" ? "answered" : "rejected", intent, text);
      return cannedResponse(guard.intent, text, links, nextSuggestions(lang, [], asked), headers);
    }

    const focus = guard.intent === "follow_up" ? conversationContext(history, records) : "";
    const retrieval = focus ? retrieve(question, records, { context: focus }) : first;
    const used = retrieval.results.map((r) => r.record);
    // A plausible but unfamiliar question still gets grounded evidence, even
    // when its phrasing shares no search terms with a published record.
    if (!used.length) used.push(...records.filter((r) => ["profile", "professional", "education", "technologies"].includes(r.id)));

    /* ---------------- Límite diario global ---------------- */
    const count = await store.incrDaily(day);
    if (count > config.dailyRequestLimit) {
      await store.metric(day, { daily_exhausted: 1 });
      const midnight = Date.UTC(now().getUTCFullYear(), now().getUTCMonth(), now().getUTCDate() + 1);
      const retryAfter = secondsUntil(midnight, now().getTime());
      return json(429, { error: "daily_limit", retryAfter }, { "retry-after": String(retryAfter) });
    }

    /* ---------------- Modelo ---------------- */
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, config.timeoutMs);
    const onClientAbort = () => controller.abort();
    req.signal?.addEventListener("abort", onClientAbort);

    const system = buildSystemPrompt({ language: lang, context: formatContext(used), today: day });

    let iterator: AsyncIterable<ModelChunk>;
    try {
      // Para el presente solo necesitamos el historial si la pregunta alude al turno anterior.
      const modelHistory = used[0]?.id === "current-work" && !focus ? [] : history;
      iterator = await (deps.stream ?? streamCompletion)({ config, system, history: modelHistory, question, signal: controller.signal });
    } catch (err) {
      clearTimeout(timer);
      req.signal?.removeEventListener("abort", onClientAbort);
      await store.metric(day, { model_errors: 1 });
      const code = err instanceof Groq.RateLimitError ? "busy" : timedOut || err instanceof Groq.APIConnectionTimeoutError ? "timeout" : "upstream";
      await record("error", guard.intent, "", { error: code, model: config.model });
      if (err instanceof Groq.RateLimitError) {
        const ra = Number(err.headers?.get("retry-after")) || 30;
        return json(429, { error: "busy", retryAfter: ra }, { "retry-after": String(ra) });
      }
      if (timedOut || err instanceof Groq.APIConnectionTimeoutError) return json(504, { error: "timeout" });
      return json(502, { error: "upstream" });
    }

    await store.metric(day, { model_calls: 1, [`intent_${guard.intent}`]: 1 });

    const allowed = getAllowedUrls(lang);
    const sanitizer = createStreamSanitizer({
      allowed,
      allowedEmails: socialLinks.email ? [socialLinks.email.handle] : [],
      forbidden: [PROMPT_CANARY, config.groqApiKey ?? "", config.upstashToken ?? "", config.turnstileSecretKey ?? ""],
    });
    const links = pickLinks(used);
    const suggestions = nextSuggestions(lang, used.slice(0, 2), asked);

    async function* events(): AsyncGenerator<ChatStreamEvent> {
      yield { type: "meta", intent: guard.intent, links, suggestions };
      let emitted = 0;
      let answer = "";
      let firstTokenMs: number | undefined;
      let usage: { prompt: number; completion: number } | undefined;
      let failure: ChatStreamErrorCode | undefined;
      try {
        for await (const chunk of iterator) {
          if (chunk.usage) usage = chunk.usage;
          if (!chunk.text) continue;
          const text = sanitizer.push(chunk.text);
          if (text) {
            firstTokenMs ??= Date.now() - startedAt;
            emitted += text.length;
            answer += text;
            yield { type: "delta", text };
          }
        }
        const rest = sanitizer.flush();
        if (rest) {
          emitted += rest.length;
          answer += rest;
          yield { type: "delta", text: rest };
        }
        if (emitted === 0) {
          answer = CANNED.unknown[lang];
          yield { type: "delta", text: answer };
        }
      } catch (err) {
        if (err instanceof LeakDetectedError) failure = "blocked";
        else if (timedOut) failure = "timeout";
        else failure = controller.signal.aborted ? "interrupted" : "upstream";
      } finally {
        clearTimeout(timer);
        req.signal?.removeEventListener("abort", onClientAbort);
        await store!.metric(day, {
          prompt_tokens: usage?.prompt ?? 0,
          completion_tokens: usage?.completion ?? 0,
          ...(failure ? { [`stream_${failure}`]: 1 } : {}),
        });
        // Si el visitante cortó la respuesta, el stream ya no sigue: se registra acá.
        if (failure === "interrupted") await record("error", guard.intent, answer, { error: failure, model: config.model, firstTokenMs });
      }
      yield failure ? { type: "error", code: failure } : { type: "done" };
      // Se registra después de avisar el final: no demora la respuesta.
      if (failure !== "interrupted") await record(failure ? "error" : "answered", guard.intent, answer, {
        model: config.model,
        firstTokenMs,
        ...(failure ? { error: failure } : {}),
        ...(usage ? { tokens: { prompt: usage.prompt, completion: usage.completion, total: usage.prompt + usage.completion } } : {}),
      });
    }

    return new Response(ndjson(events(), () => controller.abort()), { status: 200, headers: streamHeaders(headers) });
  } catch {
    // Redis caído u otro error inesperado: se falla cerrado.
    return json(503, { error: "busy", retryAfter: 30 }, { "retry-after": "30" });
  }
}
