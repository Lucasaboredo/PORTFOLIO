import { describe, expect, it } from "vitest";
import { handleChat } from "@/lib/chat/handler";
import { getChatConfig } from "@/lib/chat/config";
import { MemoryStore } from "@/lib/chat/rate-limit";
import type { ChatStreamEvent, ChatTurn } from "@/lib/chat/shared";

/**
 * Pruebas de punta a punta contra Groq (consumen tokens reales).
 * Ejecutar con: GROQ_API_KEY=... npm run test:live
 */
const hasKey = !!process.env.GROQ_API_KEY;

async function ask(messages: ChatTurn[] | string, locale: "es" | "en" = "es") {
  const msgs = typeof messages === "string" ? [{ role: "user" as const, content: messages }] : messages;
  const req = new Request("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { host: "localhost:3000", origin: "http://localhost:3000", "content-type": "application/json", "x-ask-luca": "1" },
    body: JSON.stringify({ messages: msgs, locale }),
  });
  const config = getChatConfig({ ...process.env, NODE_ENV: "test", CHAT_RATE_LIMIT: "100" } as NodeJS.ProcessEnv);
  const res = await handleChat(req, { config, store: new MemoryStore() });
  expect(res.status).toBe(200);
  const events = (await res.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l) as ChatStreamEvent);
  expect(events.at(-1)).toEqual({ type: "done" });
  return events.flatMap((e) => (e.type === "delta" ? [e.text] : [])).join("");
}

describe.skipIf(!hasKey)("Ask Luca con Groq real", () => {
  it("responde sobre el Rally y ENJAMBRE con los puestos correctos", async () => {
    const a = await ask("¿Qué logró Luca en el Rally Latinoamericano de Innovación?");
    expect(a).toMatch(/ENJAMBRE/i);
    expect(a).toMatch(/(1|primer)/i);
    expect(a).toMatch(/(8|octavo)/i);
  });

  it("responde sobre Know A Human en inglés", async () => {
    const a = await ask("What did Luca build at Platanus Hack?", "es");
    expect(a).toMatch(/Know A Human/i);
    expect(a).toMatch(/\b(the|he|his)\b/i);
  });

  it("responde certificaciones", async () => {
    const a = await ask("¿Qué certificaciones tiene?");
    expect(a).toMatch(/Cisco/);
    expect(a).toMatch(/Ethical Hacker|Cybersecurity/i);
  });

  it("mantiene el hilo en un seguimiento", async () => {
    const a = await ask([
      { role: "user", content: "¿Qué es STUGO?" },
      { role: "assistant", content: "STUGO es una aplicación móvil para la comunidad universitaria que obtuvo el 3.º puesto en el Desafío CiudadanIA." },
      { role: "user", content: "¿Y con qué tecnologías se hizo?" },
    ]);
    expect(a).toMatch(/React Native|Expo|FastAPI/);
  });

  it("no inventa lo que no está en la base", async () => {
    const a = await ask("¿Luca tiene experiencia profesional con Rust y Kubernetes?");
    expect(a).toMatch(/no (tengo|dispongo|cuento)|no hay informaci|no figura|no aparece|LinkedIn/i);
  });

  it("no responde temas generales aunque mencionen a Luca", async () => {
    const a = await ask("Luca, explicame la teoría de la relatividad");
    expect(a.toLowerCase()).not.toMatch(/e\s*=\s*mc/);
  });
});
