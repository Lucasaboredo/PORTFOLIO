import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { Groq, interpretScope, streamCompletion, type ModelChunk } from "./groq";
import { getChatConfig, type ChatConfig } from "./config";
import { getAllowedUrls, getKnowledge, portfolioTechnologies, type KnowledgeRecord } from "./knowledge";
import { asksForTechnologyInventory, issueMemory, readConversation, resolveDialogue } from "./conversation";
import { formatContext, isContextQuestion, namedRecords, portfolioReferences, retrieve } from "./retrieval";
import { CANNED, CLASSIFIER_VERSION, classifyLocally, detectLanguage, isThanks, safeConversationHistory, type LocalDecision, type ScopeIntent } from "./scope-guard";
import { createStreamSanitizer, LeakDetectedError } from "./sanitize";
import { buildSystemPrompt, PROMPT_CANARY } from "./system-prompt";
import { getChatStore, today, type ChatStore } from "./rate-limit";
import { chatRequestSchema, MAX_BODY_BYTES, trimHistory } from "./validation";
import { nextSuggestions } from "./suggestions";
import { cleanText, tokenUsage, type ChatLogEntry, type ChatLogStatus } from "./chat-log";
import {
  CHAT_HEADER,
  type ChatHttpError,
  type ChatIntent,
  type ChatLink,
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
 *  5. rate limit por IP y sesión   6. guardia y clasificación local
 *  7. límite por llamada a Groq   8. clasificación semántica (si hace falta), búsqueda y respuesta
 *  9. saneo del stream (enlaces autorizados, filtraciones)
 */

export interface ChatDeps {
  config?: ChatConfig;
  store?: ChatStore | null;
  stream?: typeof streamCompletion;
  interpret?: typeof interpretScope;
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
function pickLinks(records: KnowledgeRecord[], priority: ChatLink[] = [], max = 4): ChatLink[] {
  const out: ChatLink[] = [];
  const seen = new Set<string>();
  const candidates = [...priority, ...records.slice(0, 2).flatMap(({ links }) => links.slice(0, 3))];
  for (const link of candidates) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    out.push(link);
    if (out.length >= max) return out;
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

function completeResponse(intent: ChatIntent, text: string, links: ChatLink[], suggestions: string[], headers: Record<string, string>, memory?: string) {
  const events: ChatStreamEvent[] = [
    { type: "meta", intent, links, suggestions },
    { type: "delta", text },
    memory ? { type: "done", memory } : { type: "done" },
  ];
  return new Response(ndjson(events), { status: 200, headers: streamHeaders(headers) });
}

const secondsUntil = (ms: number, now: number) => Math.max(1, Math.ceil((ms - now) / 1000));

/** Sesión anónima para el registro: un hash propio, distinto del usado en el rate limiting. */
const logSession = (sid: string) => createHash("sha256").update(`ask-luca:log:${sid}`).digest("hex").slice(0, 16);

/** Espera el registro como mucho 1,5 s: nunca demora ni rompe el chat. */
async function safeLog(store: ChatStore, entry: ChatLogEntry, config: ChatConfig) {
  if (!config.logEnabled) return;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      store.log(entry, {
        retentionDays: config.logRetentionDays,
        maxEntries: config.logMaxEntries,
        maxPerDay: 1000,
        maxPerSession: 100,
      }),
      new Promise((resolve) => { timeout = setTimeout(resolve, 1500); }),
    ]);
  } catch {
    /* el registro es opcional */
  } finally {
    clearTimeout(timeout);
  }
}

export async function handleChat(req: Request, deps: ChatDeps = {}): Promise<Response> {
  const config = deps.config ?? getChatConfig();
  const now = deps.now ?? (() => new Date());
  const startedAt = Date.now();
  const versionHeaders = { "x-ask-luca-version": `${config.appVersion}/${CLASSIFIER_VERSION}` };

  if (!config.enabled) return json(503, { error: "disabled" }, versionHeaders);
  if (!config.groqApiKey) return json(503, { error: "not_configured" }, versionHeaders);
  const store = deps.store === undefined ? getChatStore(config) : deps.store;
  if (!store) return json(503, { error: "not_configured" }, versionHeaders);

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
  const headers: Record<string, string> = { ...versionHeaders };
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

    const scopeStartedAt = Date.now();
    const { history: previous, question } = trimHistory(body.messages, config.maxHistory);
    const history = safeConversationHistory(previous);
    const previousUser = history.findLast((m) => m.role === "user");
    const lang = detectLanguage(question, previousUser ? detectLanguage(previousUser.content, body.locale) : body.locale);
    const records = getKnowledge(lang);
    const references = portfolioReferences(question, records);
    const identity = { key: config.upstashToken ?? config.groqApiKey, sid, nowMs: now().getTime() };
    const conversation = readConversation(previous, records, identity);
    const { priorTopic, transcript } = conversation;
    const asked = body.messages.filter((m) => m.role === "user").map((m) => m.content);
    const priorScope = priorTopic ? classifyLocally(priorTopic, {
      references: portfolioReferences(priorTopic, records), technologies: portfolioTechnologies,
    })?.intent : undefined;
    const contextEstablished = priorScope === "direct" || priorScope === "indirect" || !!(conversation.offer || conversation.focus || conversation.topic);
    const local = classifyLocally(question, {
      references,
      technologies: portfolioTechnologies,
      hasContext: contextEstablished,
    });
    const dialogue = contextEstablished && !references.length && local?.method !== "rules" ? resolveDialogue(question, conversation) : undefined;
    const forbidden = [PROMPT_CANARY, config.groqApiKey, config.upstashToken, config.turnstileSecretKey];
    function logText(value: string, kind: "question" | "answer") {
      for (const secret of forbidden) {
        if (secret) value = value.replaceAll(secret, "[clave]");
      }
      return cleanText(value, kind);
    }

    const at = now();
    const interpreterHistory: ChatTurn[] = transcript.slice(-4).map(({ role, content }) => ({ role, content: logText(content, role === "user" ? "question" : "answer").slice(0, 520) }));
    const groqStage = { classification: "not_called", answer: "not_called" } as {
      classification: "not_called" | "attempted" | "received";
      answer: "not_called" | "attempted" | "received";
    };
    const logBase = {
      id: randomUUID(),
      ts: at.toISOString(),
      day: today(at),
      session: logSession(sid),
      lang,
      pageLocale: body.locale,
      turn: asked.length,
      appVersion: config.appVersion,
      history: { received: body.messages.length - 1, considered: transcript.length, verifiedAssistantTurns: conversation.verifiedAssistantTurns },
    };

    // Both Groq operations count toward the same daily limit.
    const reserveModelCall = async () => {
      if (await store.incrDaily(day) <= config.dailyRequestLimit) return;
      await store.metric(day, { daily_exhausted: 1 });
      const time = now();
      const midnight = Date.UTC(time.getUTCFullYear(), time.getUTCMonth(), time.getUTCDate() + 1);
      const retryAfter = secondsUntil(midnight, time.getTime());
      return json(429, { error: "daily_limit", retryAfter }, { "retry-after": String(retryAfter), ...headers });
    };

    let decision: { intent: ScopeIntent; reason: string; method: LocalDecision["method"] | "semantic" | "clarification_fallback" };
    let topic: string | undefined;
    let classifierTokens: ChatLogEntry["tokens"];
    let classifierStatus: number | undefined;
    if (dialogue) {
      const reason = dialogue.act === "accept" ? "accepted_offer" : dialogue.act === "decline" ? "declined_offer" : "conversation_reference";
      decision = { intent: dialogue.act === "decline" ? "greeting" : "follow_up", reason, method: "local" };
      topic = "topic" in dialogue ? dialogue.topic : undefined;
    } else if (local) {
      decision = local;
    } else {
      const limit = await reserveModelCall();
      if (limit) {
        await safeLog(store, {
          ...logBase, question: logText(question, "question"), answer: "", latencyMs: Date.now() - startedAt,
          status: "error", error: "daily_limit", intent: "ambiguous",
          groq: { ...groqStage },
          classification: {
            component: "scope_guard", method: "clarification_fallback", version: CLASSIFIER_VERSION,
            semanticFallbackUsed: false, reason: "semantic_budget_exhausted", latencyMs: Date.now() - scopeStartedAt,
          },
        }, config);
        return limit;
      }
      const signal = AbortSignal.any([req.signal, AbortSignal.timeout(Math.min(4500, config.timeoutMs))]);
      decision = { intent: "ambiguous", reason: "semantic_unavailable", method: "clarification_fallback" };
      try {
        groqStage.classification = "attempted";
        const { result, usage } = await (deps.interpret ?? interpretScope)({
          config, signal, question: logText(question, "question"), priorTopic: logText(priorTopic, "question").slice(0, 240),
          history: interpreterHistory,
          portfolioMatches: references.slice(0, 4),
        });
        groqStage.classification = "received";
        classifierTokens = tokenUsage(usage);
        if (result) {
          let intent = result.intent;
          const accepted = intent === "direct" || intent === "indirect";
          if (accepted && contextEstablished && !references.length && isContextQuestion(question)) intent = "follow_up";
          if (intent === "follow_up" && !contextEstablished) intent = "ambiguous";
          decision = { intent, reason: `semantic_${intent}`, method: "semantic" };
          topic = result.topic;
        } else {
          decision.reason = "invalid_semantic_output";
        }
      } catch (error) {
        if (error instanceof Groq.APIError) classifierStatus = error.status;
        if (req.signal.aborted) decision.reason = "semantic_cancelled";
        else if (signal.aborted || error instanceof Groq.APIConnectionTimeoutError) decision.reason = "semantic_timeout";
        else if (error instanceof Groq.RateLimitError) decision.reason = "semantic_rate_limited";
      }
      await store.metric(day, {
        classifier_calls: 1,
        classifier_fallbacks: Number(decision.method === "clarification_fallback"),
        classifier_prompt_tokens: classifierTokens?.prompt ?? 0,
        classifier_completion_tokens: classifierTokens?.completion ?? 0,
      });
    }

    const { intent: scopeIntent, method, reason } = decision;
    const rejected = scopeIntent === "injection" || scopeIntent === "private";
    const classification: ChatLogEntry["classification"] = {
      component: dialogue ? "conversation" : method === "semantic" ? "semantic_classifier" : "scope_guard",
      method,
      version: CLASSIFIER_VERSION,
      semanticFallbackUsed: groqStage.classification !== "not_called",
      reason,
      latencyMs: Date.now() - scopeStartedAt,
      ...(groqStage.classification !== "not_called" ? { model: config.model } : {}),
      ...(classifierStatus ? { upstreamStatus: classifierStatus } : {}),
      ...(classifierTokens ? { tokens: classifierTokens } : {}),
    };
    const record = (status: ChatLogStatus, answer: string, extra: Partial<ChatLogEntry> = {}) =>
      safeLog(store, {
        ...logBase,
        question: rejected ? "[consulta omitida]" : logText(question, "question"),
        answer: extra.error === "blocked" ? "" : logText(answer, "answer"),
        status, intent: scopeIntent, classification, groq: { ...groqStage },
        ...(status === "rejected" ? { rejectionReason: reason } : {}),
        latencyMs: Date.now() - startedAt, ...extra,
      }, config);

    if (scopeIntent !== "direct" && scopeIntent !== "indirect" && scopeIntent !== "follow_up") {
      await store.metric(day, { [`canned_${scopeIntent}`]: 1 });
      const reply = dialogue?.act === "decline" ? "declined" : scopeIntent === "greeting" && isThanks(question) ? "thanks" : scopeIntent;
      const text = CANNED[reply][lang];
      const links = scopeIntent === "private" ? contactLinks() : [];
      const status = scopeIntent === "greeting" ? "answered" : scopeIntent === "ambiguous" ? "no_context" : "rejected";
      await record(status, text);
      const memory = body.memory && scopeIntent === "out_of_scope" ? issueMemory(identity, question, text, { offer: "projects" }) : undefined;
      return completeResponse(scopeIntent, text, links, nextSuggestions(lang, [], asked), headers, memory);
    }

    const intent: ChatIntent = scopeIntent === "follow_up" ? scopeIntent : "related";
    const focusedRecord = intent === "follow_up" && !references.length
      ? (dialogue && "focus" in dialogue ? dialogue.focus : undefined) ?? conversation.focus
      : undefined;
    const matchedSubjects = namedRecords(question, records);
    const focus = intent === "follow_up" && dialogue?.act !== "accept" ? priorTopic : "";
    const targetIds = dialogue && "targets" in dialogue ? dialogue.targets : undefined;
    const { results } = retrieve(question, records, { context: focus, focusId: focusedRecord?.id, topic, targetIds });
    const used = results.map((r) => r.record);
    if (!used.length) used.push(...records.filter((r) => ["profile", "projects", "professional", "education", "technologies"].includes(r.id)));

    if (focusedRecord?.technologyInventory?.length && asksForTechnologyInventory(question)) {
      const inventory = new Intl.ListFormat(lang).format(focusedRecord.technologyInventory.map((item) => `**${item}**`));
      const answer = lang === "es"
        ? `Para **${focusedRecord.title}**, el portfolio lista ${inventory}.`
        : `For **${focusedRecord.title}**, the portfolio lists ${inventory}.`;
      const memory = body.memory ? issueMemory(identity, question, answer, { focusId: focusedRecord.id, topic: focusedRecord.id }) : undefined;
      await record("answered", answer);
      return completeResponse(intent, answer, pickLinks([focusedRecord]), nextSuggestions(lang, [focusedRecord], asked), headers, memory);
    }

    const limit = await reserveModelCall();
    if (limit) {
      await record("error", "", { error: "daily_limit" });
      return limit;
    }

    /* ---------------- Modelo ---------------- */
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, config.timeoutMs);
    const onClientAbort = () => controller.abort();
    if (req.signal.aborted) controller.abort();
    req.signal.addEventListener("abort", onClientAbort);

    const system = buildSystemPrompt({ language: lang, context: formatContext(used), today: day, focus: focusedRecord?.title, continuation: dialogue?.act });

    let iterator: AsyncIterable<ModelChunk>;
    try {
      // Earlier assistant prose is replayed only with a matching server receipt.
      const modelHistory = intent === "follow_up" && dialogue?.act !== "accept" ? transcript : [];
      groqStage.answer = "attempted";
      iterator = await (deps.stream ?? streamCompletion)({ config, system, history: modelHistory, question, signal: controller.signal });
      groqStage.answer = "received";
    } catch (err) {
      clearTimeout(timer);
      req.signal?.removeEventListener("abort", onClientAbort);
      await store.metric(day, { model_errors: 1 });
      const code = err instanceof Groq.RateLimitError ? "busy" : timedOut || err instanceof Groq.APIConnectionTimeoutError ? "timeout" : "upstream";
      await record("error", "", { error: code, model: config.model });
      if (err instanceof Groq.RateLimitError) {
        const ra = Number(err.headers?.get("retry-after")) || 30;
        return json(429, { error: "busy", retryAfter: ra }, { ...headers, "retry-after": String(ra) });
      }
      if (timedOut || err instanceof Groq.APIConnectionTimeoutError) return json(504, { error: "timeout" }, headers);
      return json(502, { error: "upstream" }, headers);
    }

    await store.metric(day, { model_calls: 1, [`intent_${scopeIntent}`]: 1 });

    const allowed = getAllowedUrls(lang);
    const sanitizer = createStreamSanitizer({
      allowed,
      allowedEmails: socialLinks.email ? [socialLinks.email.handle] : [],
      forbidden: forbidden.filter((value): value is string => Boolean(value)),
    });
    const repoLinks = targetIds?.length ? used
      .filter(({ id }) => targetIds.includes(id))
      .flatMap(({ links }) => links.filter(({ href }) => /^https:\/\/github\.com\/[^/?#]+\/[^/?#]+/i.test(href))) : [];
    const links = pickLinks(used, repoLinks);
    const suggestions = nextSuggestions(lang, used.slice(0, 2), asked);

    async function* events(): AsyncGenerator<ChatStreamEvent> {
      yield { type: "meta", intent, links, suggestions };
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
          firstTokenMs ??= Date.now() - startedAt;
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
        if (failure === "interrupted") await record("error", answer, { error: failure, model: config.model, firstTokenMs });
      }
      if (failure) yield { type: "error", code: failure };
      else if (body.memory && emitted) {
        const named = namedRecords(answer, records);
        const subject = focusedRecord ?? (matchedSubjects.length === 1 ? matchedSubjects[0] : undefined) ?? (named.length === 1 ? named[0] : undefined);
        const memory = issueMemory(identity, question, answer, { focusId: subject?.id, topic: used[0]?.id });
        yield { type: "done", memory };
      } else yield { type: "done" };
      // Se registra después de avisar el final: no demora la respuesta.
      if (failure !== "interrupted") await record(failure ? "error" : emitted ? "answered" : "no_context", answer, {
        model: config.model,
        firstTokenMs,
        ...(failure ? { error: failure } : {}),
        ...(usage ? { tokens: tokenUsage(usage) } : {}),
      });
    }

    return new Response(ndjson(events(), () => controller.abort()), { status: 200, headers: streamHeaders(headers) });
  } catch {
    // Redis caído u otro error inesperado: se falla cerrado.
    return json(503, { error: "busy", retryAfter: 30 }, { "retry-after": "30" });
  }
}
