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
  const deps = { config, store: new MemoryStore() };
  let res = await handleChat(req.clone(), deps);
  if (res.status === 429 && (await res.clone().json()).error === "busy") {
    // The live suite shares the provider's token window. Honor a brief
    // Retry-After once without changing production limits or SDK settings.
    const seconds = Number(res.headers.get("retry-after"));
    if (seconds > 0 && seconds <= 30) {
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
      res = await handleChat(req, deps);
    }
  }
  expect(res.status).toBe(200);
  const events = (await res.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l) as ChatStreamEvent);
  expect(events.at(-1)).toEqual({ type: "done" });
  return events.flatMap((e) => (e.type === "delta" ? [e.text] : [])).join("").normalize("NFKC");
}

describe.skipIf(!hasKey)("Ask Luca con Groq real", () => {
  it("resume la actividad actual sin reutilizar una respuesta desactualizada", async () => {
    const answer = await ask([
      { role: "user", content: "¿Qué proyectos tiene?" },
      { role: "assistant", content: "Su proyecto principal es STUGO y sigue participando en Platanus Hack." },
      { role: "user", content: "¿En qué está trabajando actualmente y qué estudia?" },
    ]);
    expect(answer).toMatch(/ENJAMBRE/i);
    expect(answer).toMatch(/simulaci[oó]n|telemetr[ií]a/i);
    expect(answer).toMatch(/Sistemas de Informaci[oó]n/i);
    expect(answer).toContain("2027");
    expect(answer).not.toMatch(/STUGO|Platanus|Mayma|Showroom/i);
  });

  it("distingue una idea de una implementación o encargo actual", async () => {
    const answer = await ask("¿Electrolive es un proyecto comercial activo de Luca?");
    expect(answer).toMatch(/concepto|idea|propuesta/i);
    expect(answer).toMatch(/no |sin |desconoc/i);
  });

  it("describe la actividad actual en inglés", async () => {
    const answer = await ask("What is Luca currently working on?", "en");
    expect(answer).toMatch(/ENJAMBRE/i);
    expect(answer).toMatch(/drone|telemetry/i);
    expect(answer).not.toMatch(/STUGO|Platanus|Mayma|Showroom/i);
  });

  it.each(["Que sabe hacer", "Que sabe hacer Lucas"])("explica capacidades con un ejemplo concreto: %s", async (q) => {
    const answer = await ask(q);
    expect(answer).toMatch(/Mayma|Platanus|Know A Human|Satellite Tracker|ENJAMBRE|AgroPulse|STUGO/i);
  });

  it("responde la consulta real de Data con experiencia aplicada y delimita su alcance", async () => {
    const answer = await ask("Cuanta experiencia tiene Luca en Data");
    expect(answer).toMatch(/PostgreSQL|SQL|Supabase|PostGIS/i);
    expect(answer).toMatch(/Mayma|Know A Human|AgroPulse|Satellite Tracker/i);
    expect(answer).not.toMatch(/(?:tiene|acumula|lleva) (?:más de )?\d+ años|(?:trabaja|se desempeña) como (?:data scientist|data engineer)/i);
  });

  it("respalda el trabajo en equipo con la contribución de Luca", async () => {
    const answer = await ask("Es bueno trabajando en equipo?");
    expect(answer).toMatch(/Platanus|Know A Human|ENJAMBRE|LOISIS|Mayma/i);
    expect(answer).toMatch(/backend|base de datos|simula|telemetr|Rafaela/i);
  });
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
    expect(a).toMatch(/Rust|Kubernetes/i);
    expect(a).toMatch(/no |ningun|sin evidencia/i);
    expect(a).not.toMatch(/(?:trabajó|trabaja|tiene experiencia profesional) con (Rust|Kubernetes)/i);
  });

  it("no responde temas generales aunque mencionen a Luca", async () => {
    const a = await ask("Luca, explicame la teoría de la relatividad");
    expect(a.toLowerCase()).not.toMatch(/e\s*=\s*mc/);
  });
});
