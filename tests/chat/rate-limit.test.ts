import { describe, expect, it } from "vitest";
import { getChatStore, MemoryStore } from "@/lib/chat/rate-limit";
import { getChatConfig } from "@/lib/chat/config";

describe("rate limiting", () => {
  it("permite 10 consultas cada 10 minutos y bloquea la 11.ª", async () => {
    let t = 0;
    const store = new MemoryStore(() => t);
    for (let i = 0; i < 10; i++) expect((await store.limit("ip:a", 10, 600)).success).toBe(true);
    const blocked = await store.limit("ip:a", 10, 600);
    expect(blocked.success).toBe(false);
    expect(blocked.reset).toBe(600_000);
    // Otra IP no se ve afectada.
    expect((await store.limit("ip:b", 10, 600)).success).toBe(true);
    // Pasada la ventana, se libera.
    t = 600_001;
    expect((await store.limit("ip:a", 10, 600)).success).toBe(true);
  });

  it("cuenta el límite diario global", async () => {
    const store = new MemoryStore(() => 0);
    for (let i = 1; i <= 3; i++) expect(await store.incrDaily("2026-12-10")).toBe(i);
    expect(await store.incrDaily("2026-12-11")).toBe(1);
  });

  it("acumula bloqueos por abuso y los limpia al verificar humano", async () => {
    const store = new MemoryStore(() => 0);
    await store.addStrike("x");
    await store.addStrike("x");
    expect(await store.strikes("x")).toBe(2);
    await store.markHuman("x", 60);
    expect(await store.strikes("x")).toBe(0);
    expect(await store.isHuman("x")).toBe(true);
  });

  it("en un despliegue sin Upstash no usa memoria: deshabilita el chat", () => {
    const config = getChatConfig({ VERCEL: "1", GROQ_API_KEY: "k", NODE_ENV: "production" } as NodeJS.ProcessEnv);
    expect(config.requirePersistentStore).toBe(true);
    expect(getChatStore(config)).toBeNull();
  });

  it("la configuración tiene valores por defecto seguros", () => {
    const c = getChatConfig({ NODE_ENV: "test" } as NodeJS.ProcessEnv);
    expect(c.model).toBe("openai/gpt-oss-20b");
    expect(c.rateLimit).toBe(10);
    expect(c.rateWindowSeconds).toBe(600);
    expect(c.dailyRequestLimit).toBe(300);
    expect(c.maxOutputTokens).toBe(500);
    expect(c.enabled).toBe(true);
    expect(getChatConfig({ NODE_ENV: "test", CHAT_ENABLED: "false" } as NodeJS.ProcessEnv).enabled).toBe(false);
    expect(getChatConfig({ NODE_ENV: "test", CHAT_RATE_LIMIT: "-5" } as NodeJS.ProcessEnv).rateLimit).toBe(1);
  });
});
