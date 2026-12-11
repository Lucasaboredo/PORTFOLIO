import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { ChatConfig } from "./config";
import { LOG_PREFIX, type ChatLogEntry, type ChatLogOptions } from "./chat-log";

/**
 * Límites de uso y métricas de Ask Luca.
 * ------------------------------------------------------------------
 * - En producción usa Upstash Redis (persistente y compartido entre
 *   instancias serverless). Sin Upstash configurado en un despliegue,
 *   el chat queda deshabilitado: nunca se depende de un Map en memoria.
 * - En desarrollo y tests usa un almacén en memoria equivalente.
 * - Las métricas son contadores diarios agregados: nunca se guarda
 *   el contenido de las conversaciones ni la IP en las métricas.
 * - El registro de consultas (opcional) vive aparte, en ask-luca:logs:*
 *   (ver chat-log.ts).
 */

export interface LimitResult {
  success: boolean;
  remaining: number;
  /** Epoch en ms en que se libera la ventana. */
  reset: number;
}

export interface ChatStore {
  readonly kind: "upstash" | "memory";
  /** Ventana deslizante por identificador (ip:… o sid:…). */
  limit(id: string, max: number, windowSeconds: number): Promise<LimitResult>;
  /** Incrementa y devuelve el contador global del día (solo llamadas al modelo). */
  incrDaily(day: string): Promise<number>;
  /** Suma un bloqueo por abuso a la IP (expira en 1 h) y devuelve el total. */
  addStrike(ip: string): Promise<number>;
  strikes(ip: string): Promise<number>;
  markHuman(ip: string, ttlSeconds: number): Promise<void>;
  isHuman(ip: string): Promise<boolean>;
  /** Métricas agregadas del día (best-effort, nunca rompe la respuesta). */
  metric(day: string, fields: Record<string, number>): Promise<void>;
  /** Guarda una consulta en ask-luca:logs:* (best-effort, nunca rompe la respuesta). */
  log(entry: ChatLogEntry, opts: ChatLogOptions): Promise<void>;
}

const PREFIX = "askluca";
const STRIKE_TTL = 3600;
const METRICS_TTL = 60 * 60 * 24 * 45;

/* ------------------------------------------------------------------ */
/* Upstash                                                             */
/* ------------------------------------------------------------------ */

class UpstashStore implements ChatStore {
  readonly kind = "upstash" as const;
  private limiters = new Map<string, Ratelimit>();

  constructor(private redis: Redis) {}

  private limiter(max: number, windowSeconds: number) {
    const key = `${max}/${windowSeconds}`;
    let rl = this.limiters.get(key);
    if (!rl) {
      rl = new Ratelimit({
        redis: this.redis,
        limiter: Ratelimit.slidingWindow(max, `${windowSeconds} s`),
        prefix: `${PREFIX}:rl`,
        analytics: false,
        timeout: 2000,
      });
      this.limiters.set(key, rl);
    }
    return rl;
  }

  async limit(id: string, max: number, windowSeconds: number) {
    const r = await this.limiter(max, windowSeconds).limit(id);
    return { success: r.success, remaining: r.remaining, reset: r.reset };
  }

  async incrDaily(day: string) {
    const key = `${PREFIX}:daily:${day}`;
    const n = await this.redis.incr(key);
    if (n === 1) await this.redis.expire(key, 60 * 60 * 48);
    return n;
  }

  async addStrike(ip: string) {
    const key = `${PREFIX}:strike:${ip}`;
    const n = await this.redis.incr(key);
    if (n === 1) await this.redis.expire(key, STRIKE_TTL);
    return n;
  }

  async strikes(ip: string) {
    return Number((await this.redis.get<number>(`${PREFIX}:strike:${ip}`)) ?? 0);
  }

  async markHuman(ip: string, ttlSeconds: number) {
    await this.redis.set(`${PREFIX}:human:${ip}`, 1, { ex: ttlSeconds });
    await this.redis.del(`${PREFIX}:strike:${ip}`);
  }

  async isHuman(ip: string) {
    return (await this.redis.get(`${PREFIX}:human:${ip}`)) !== null;
  }

  async metric(day: string, fields: Record<string, number>) {
    try {
      const key = `${PREFIX}:metrics:${day}`;
      const p = this.redis.pipeline();
      for (const [f, v] of Object.entries(fields)) if (v) p.hincrby(key, f, Math.round(v));
      p.expire(key, METRICS_TTL);
      await p.exec();
    } catch {
      /* las métricas nunca bloquean el chat */
    }
  }

  async log(entry: ChatLogEntry, opts: ChatLogOptions) {
    try {
      const at = Date.parse(entry.ts);
      const retention = opts.retentionDays * 86_400;
      const json = JSON.stringify(entry);
      const all = `${LOG_PREFIX}:all`;
      const dayKey = `${LOG_PREFIX}:day:${entry.day}`;
      const sessionKey = `${LOG_PREFIX}:session:${entry.session}`;
      const dayEnd = Math.floor(Date.parse(`${entry.day}T00:00:00Z`) / 1000) + 86_400;
      const p = this.redis.pipeline();
      p.zadd(all, { score: at, member: json });
      p.zremrangebyscore(all, 0, at - retention * 1000);
      p.zremrangebyrank(all, 0, -(opts.maxEntries + 1));
      p.expire(all, retention);
      p.lpush(dayKey, json);
      p.ltrim(dayKey, 0, opts.maxPerDay - 1);
      p.expireat(dayKey, dayEnd + retention);
      p.lpush(sessionKey, json);
      p.ltrim(sessionKey, 0, opts.maxPerSession - 1);
      p.expire(sessionKey, retention);
      await p.exec();
    } catch {
      /* el registro nunca bloquea el chat */
    }
  }
}

/* ------------------------------------------------------------------ */
/* Memoria (solo desarrollo y tests)                                   */
/* ------------------------------------------------------------------ */

export class MemoryStore implements ChatStore {
  readonly kind = "memory" as const;
  private hits = new Map<string, number[]>();
  private counters = new Map<string, { n: number; exp: number }>();
  readonly metrics = new Map<string, Record<string, number>>();
  readonly logs: ChatLogEntry[] = [];

  constructor(private now: () => number = Date.now) {}

  async limit(id: string, max: number, windowSeconds: number) {
    const t = this.now();
    const from = t - windowSeconds * 1000;
    const list = (this.hits.get(id) ?? []).filter((x) => x > from);
    const success = list.length < max;
    if (success) list.push(t);
    this.hits.set(id, list);
    const reset = (list[0] ?? t) + windowSeconds * 1000;
    return { success, remaining: Math.max(0, max - list.length), reset };
  }

  private incr(key: string, ttlSeconds: number) {
    const t = this.now();
    const cur = this.counters.get(key);
    const next = cur && cur.exp > t ? { n: cur.n + 1, exp: cur.exp } : { n: 1, exp: t + ttlSeconds * 1000 };
    this.counters.set(key, next);
    return next.n;
  }

  private get(key: string) {
    const cur = this.counters.get(key);
    return cur && cur.exp > this.now() ? cur.n : 0;
  }

  async incrDaily(day: string) {
    return this.incr(`daily:${day}`, 60 * 60 * 48);
  }
  async addStrike(ip: string) {
    return this.incr(`strike:${ip}`, STRIKE_TTL);
  }
  async strikes(ip: string) {
    return this.get(`strike:${ip}`);
  }
  async markHuman(ip: string, ttlSeconds: number) {
    this.counters.set(`human:${ip}`, { n: 1, exp: this.now() + ttlSeconds * 1000 });
    this.counters.delete(`strike:${ip}`);
  }
  async isHuman(ip: string) {
    return this.get(`human:${ip}`) > 0;
  }
  async metric(day: string, fields: Record<string, number>) {
    const m = this.metrics.get(day) ?? {};
    for (const [f, v] of Object.entries(fields)) m[f] = (m[f] ?? 0) + v;
    this.metrics.set(day, m);
  }
  async log(entry: ChatLogEntry, opts: ChatLogOptions) {
    this.logs.unshift(entry);
    this.logs.splice(opts.maxEntries);
  }
}

/* ------------------------------------------------------------------ */
/* Selección                                                           */
/* ------------------------------------------------------------------ */

const g = globalThis as unknown as { __askLucaStore?: ChatStore; __askLucaUpstash?: { url: string; store: ChatStore } };

/** Permite inyectar un almacén en los tests. */
export function setChatStoreForTests(store: ChatStore | undefined) {
  g.__askLucaStore = store;
}

/**
 * Devuelve el almacén a usar, o null si el despliegue no tiene Upstash
 * (en ese caso el endpoint responde 503 en vez de usar memoria).
 */
export function getChatStore(config: ChatConfig): ChatStore | null {
  if (config.upstashUrl && config.upstashToken) {
    // Se recrea si cambió la URL o la clase (recarga en desarrollo con una versión anterior en memoria).
    if (g.__askLucaUpstash?.url !== config.upstashUrl || !(g.__askLucaUpstash.store instanceof UpstashStore)) {
      const redis = new Redis({ url: config.upstashUrl, token: config.upstashToken });
      g.__askLucaUpstash = { url: config.upstashUrl, store: new UpstashStore(redis) };
    }
    return g.__askLucaUpstash.store;
  }
  if (config.requirePersistentStore) return null;
  g.__askLucaStore ??= new MemoryStore();
  return g.__askLucaStore;
}

/** Día UTC (YYYY-MM-DD) para los contadores. */
export const today = (now = new Date()) => now.toISOString().slice(0, 10);
