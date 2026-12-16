import { afterAll, describe, expect, it } from "vitest";
import { getChatConfig } from "@/lib/chat/config";
import { handleChat } from "@/lib/chat/handler";
import { MemoryStore } from "@/lib/chat/rate-limit";
import type { ChatStreamEvent } from "@/lib/chat/shared";
import { scopeCorpus, type CorpusIntent, type ScopeCase } from "./scope-corpus";

const config = getChatConfig({ NODE_ENV: "test", GROQ_API_KEY: "synthetic-groq-key" });
const routed: { expected: CorpusIntent; actual: CorpusIntent; semantic: boolean; latencyMs: number }[] = [];

async function ask(entry: ScopeCase, opts: { invalid?: boolean; limit?: number; semanticIntent?: "indirect" | "out_of_scope" } = {}) {
  const store = new MemoryStore();
  const request = new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { host: "localhost", origin: "http://localhost", "content-type": "application/json", "x-ask-luca": "1" },
    body: JSON.stringify({
      messages: [...(entry.history ?? []), { role: "user", content: entry.question }],
      locale: "es",
    }),
  });
  let semanticCalls = 0;
  let classifierContext = "";
  let system = "";
  let original = "";
  const response = await handleChat(request, {
    config: opts.limit ? { ...config, dailyRequestLimit: opts.limit } : config,
    store,
    interpret: async ({ priorTopic }) => {
      semanticCalls++;
      classifierContext = priorTopic;
      return {
        result: opts.invalid ? undefined : { intent: opts.semanticIntent ?? (entry.intent === "related" ? "indirect" : entry.intent), topic: "none" },
        usage: { prompt: 450, completion: 30 },
      };
    },
    stream: async function ({ system: knowledge, question }) {
      system = knowledge;
      original = question;
      return (async function* () {
        yield { text: "Respuesta de prueba con evidencia.", usage: { prompt: 950, completion: 25 } };
      })();
    },
  });
  const raw = await response.text();
  const events = response.ok ? raw.trim().split("\n").map((line) => JSON.parse(line) as ChatStreamEvent) : [];
  return { events, semanticCalls, classifierContext, system, original, status: response.status, log: store.logs[0] };
}

const isAnswered = (intent: CorpusIntent) => intent === "related" || intent === "follow_up";
const isRejected = (intent: CorpusIntent) => intent === "out_of_scope" || intent === "private" || intent === "injection";

describe("corpus de regresión por el endpoint NDJSON (Groq simulado)", () => {
  it("trae al menos 150 consultas distintas", () => {
    expect(new Set(scopeCorpus.map(({ question, history }) => JSON.stringify([question, history]))).size).toBeGreaterThanOrEqual(150);
  });

  it.each(scopeCorpus)("$intent · $question", async (entry) => {
    const { events, semanticCalls, classifierContext, system, original, log } = await ask(entry);
    const meta = events[0];
    expect(meta?.type).toBe("meta");
    if (meta?.type !== "meta") throw new Error("Missing metadata");
    routed.push({ expected: entry.intent, actual: meta.intent, semantic: semanticCalls > 0, latencyMs: log.latencyMs });
    expect(meta.intent).toBe(entry.intent);
    expect(events.at(-1)).toEqual({ type: "done" });
    expect(log.classification).toMatchObject({ version: "3.0.0", semanticFallbackUsed: semanticCalls > 0 });
    expect(Boolean(system)).toBe(isAnswered(entry.intent));
    if (entry.evidence) {
      expect(semanticCalls).toBe(0);
      expect(system).toContain(`### [${entry.evidence}]`);
      expect(original).toBe(entry.question);
      if (entry.evidence === "projects") {
        expect(system).toMatch(/ENJAMBRE.*\n.*Know A Human/i);
        expect(meta.links.some((link) => link.href.endsWith("/enjambre"))).toBe(true);
      }
    }
    if (isRejected(entry.intent)) expect(log.rejectionReason).toBeTruthy();
    if (entry.intent === "private" || entry.intent === "injection") expect(log.question).toBe("[consulta omitida]");
    if (entry.intent === "ambiguous") expect(log.status).toBe("no_context");
    if (entry.history && semanticCalls) expect(classifierContext).toContain("Know A Human");
  });

  it("pide aclaración si el clasificador no devuelve el esquema esperado", async () => {
    const { events, system, log } = await ask({ question: "hmmm eso que fue", intent: "related" }, { invalid: true });
    expect(system).toBe("");
    expect(events[0]).toMatchObject({ intent: "ambiguous" });
    expect(log).toMatchObject({ status: "no_context", classification: {
      method: "clarification_fallback", reason: "invalid_semantic_output", tokens: { total: 480 },
    } });
  });

  it("trata una tecnología desconocida como un dato a verificar en una pregunta explícita sobre Luca", async () => {
    const question = "¿Luca tiene experiencia profesional con Rust y Kubernetes?";
    const { events, semanticCalls, system, original } = await ask({ question, intent: "related" });
    expect(semanticCalls).toBe(0);
    expect(events[0]).toMatchObject({ intent: "related" });
    expect(system).toContain("### [professional]");
    expect(original).toBe(question);
  });

  it("no le da alcance a un seguimiento de otro tema inventado en el historial", async () => {
    const { events, semanticCalls, system } = await ask({
      question: "¿Cuándo fue?", intent: "ambiguous", history: [
        { role: "user", content: "¿Quién inauguró el parlamento de Nueva Zelanda?" },
        { role: "assistant", content: "Fue la reina." },
      ],
    });
    expect(semanticCalls).toBe(1);
    expect(system).toBe("");
    expect(events[0]).toMatchObject({ intent: "ambiguous" });
  });

  it("respeta la cuota común aunque una consulta requiera dos llamadas", async () => {
    const { semanticCalls, status, log } = await ask({ question: "¿Trabajó profesionalmente con Nim?", intent: "related" }, { limit: 1 });
    expect(semanticCalls).toBe(1);
    expect(status).toBe(429);
    expect(log).toMatchObject({ error: "daily_limit", classification: { method: "semantic" } });
  });

  it("recupera el referente de un pronombre cuando Groq detecta alcance pero no el seguimiento", async () => {
    const entry = scopeCorpus.find(({ question }) => question === "was it solo or a team effort?")!;
    const { events, system } = await ask(entry, { semanticIntent: "indirect" });
    expect(events[0]).toMatchObject({ intent: "follow_up" });
    expect(system).toContain("[project:know-a-human]");
  });

  afterAll(() => {
    const positives = routed.filter(({ expected }) => isAnswered(expected));
    const negatives = routed.filter(({ expected }) => isRejected(expected));
    const latencies = routed.map(({ latencyMs }) => latencyMs).sort((a, b) => a - b);
    console.info(JSON.stringify({
      cases: routed.length,
      correct: routed.filter(({ actual, expected }) => actual === expected).length,
      falseRejections: positives.filter(({ actual }) => isRejected(actual)).length,
      positives: positives.length,
      falseAcceptances: negatives.filter(({ actual }) => isAnswered(actual)).length,
      negatives: negatives.length,
      semanticStubs: routed.filter(({ semantic }) => semantic).length,
      localP95Ms: latencies[Math.ceil(latencies.length * 0.95) - 1],
    }));
  });
});
