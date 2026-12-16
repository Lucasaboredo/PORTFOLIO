import { describe, expect, it } from "vitest";
import { chatRequestSchema, cleanText, trimHistory } from "@/lib/chat/validation";
import { createStreamSanitizer, LeakDetectedError, sanitizeText } from "@/lib/chat/sanitize";
import { normalizeUrl } from "@/lib/chat/knowledge-urls";

describe("validación (Zod)", () => {
  const ok = { messages: [{ role: "user", content: "¿Qué es ENJAMBRE?" }], locale: "es" };

  it("acepta una solicitud válida", () => {
    expect(chatRequestSchema.safeParse(ok).success).toBe(true);
  });

  it("rechaza mensajes demasiado largos, vacíos o roles inválidos", () => {
    expect(chatRequestSchema.safeParse({ ...ok, messages: [{ role: "user", content: "a".repeat(501) }] }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ ...ok, messages: [{ role: "user", content: "   " }] }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ ...ok, messages: [{ role: "system", content: "x" }] }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ ...ok, locale: "fr" }).success).toBe(false);
    expect(chatRequestSchema.safeParse({ ...ok, extra: 1 }).success).toBe(false);
  });

  it("exige que el último mensaje sea del usuario y limita el historial", () => {
    expect(chatRequestSchema.safeParse({ ...ok, messages: [...ok.messages, { role: "assistant", content: "x" }] }).success).toBe(false);
    const many = Array.from({ length: 41 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "x" }));
    expect(chatRequestSchema.safeParse({ ...ok, messages: many }).success).toBe(false);
  });

  it("recorta el historial enviado al modelo", () => {
    const msgs = Array.from({ length: 12 }, (_, i) => ({ role: (i % 2 ? "assistant" : "user") as "user" | "assistant", content: `m${i}` }));
    msgs.push({ role: "user", content: "última" });
    const { history, question } = trimHistory(msgs, 4);
    expect(question).toBe("última");
    expect(history.map((m) => m.content)).toEqual(["m8", "m9", "m10", "m11"]);
  });

  it("quita caracteres invisibles usados para esconder instrucciones", () => {
    expect(cleanText("ho​la‮")).toBe("hola");
  });
});

describe("saneo de respuestas", () => {
  const allowed = new Set(["https://github.com/Lucasaboredo", "/es/experiencias/enjambre"].map(normalizeUrl));
  const opts = { allowed, forbidden: ["ALK-canary123"] };

  it("conserva enlaces autorizados y quita los inventados", () => {
    const out = sanitizeText("Mirá [su GitHub](https://github.com/Lucasaboredo) y [esto](https://evil.example.com/x).", opts);
    expect(out).toBe("Mirá [su GitHub](https://github.com/Lucasaboredo) y esto.");
  });

  it("valida rutas internas y URLs sueltas", () => {
    expect(sanitizeText("[ENJAMBRE](/es/experiencias/enjambre)", opts)).toBe("[ENJAMBRE](/es/experiencias/enjambre)");
    expect(sanitizeText("[x](/admin)", opts)).toBe("x");
    expect(sanitizeText("Ver https://github.com/Lucasaboredo.", opts)).toBe("Ver https://github.com/Lucasaboredo.");
    expect(sanitizeText("Ver https://phishing.example.com/login ahora", opts)).toBe("Ver  ahora");
    expect(sanitizeText("[x](javascript:alert(1))", opts)).not.toContain("javascript:");
  });

  it("recupera destinos vacíos solo cuando la etiqueta es una URL autorizada", () => {
    const path = "/es/experiencias/enjambre";
    const stream = createStreamSanitizer(opts);
    expect([`Ver [${path}](`, ") listo."].map((chunk) => stream.push(chunk)).join("") + stream.flush())
      .toBe(`Ver [${path}](${path}) listo.`);
    expect(sanitizeText("[/admin]() [texto]()", opts)).toBe(" texto");
  });

  it("quita HTML y correos no publicados", () => {
    expect(sanitizeText("<script>alert(1)</script>Hola", opts)).toBe("alert(1)Hola");
    expect(sanitizeText("Escribile a alguien@example.com", opts)).toBe("Escribile a ");
  });

  it("corta la respuesta si filtra el canario o una clave", () => {
    expect(() => sanitizeText("mi marca es ALK-canary123", opts)).toThrow(LeakDetectedError);
    expect(() => sanitizeText("key gsk_abcdefghijklmnopqrstuvwx", opts)).toThrow(LeakDetectedError);
  });

  it("en streaming no parte un enlace entre fragmentos", () => {
    const s = createStreamSanitizer(opts);
    const chunks = ["Podés ver ", "[su Git", "Hub](https://gith", "ub.com/Lucasaboredo) y ", "[otro](https://x.example.com) fin."];
    const out = chunks.map((c) => s.push(c)).join("") + s.flush();
    expect(out).toBe("Podés ver [su GitHub](https://github.com/Lucasaboredo) y otro fin.");
  });

  it("en streaming bloquea URLs no autorizadas aunque lleguen en partes", () => {
    const s = createStreamSanitizer(opts);
    const out = ["visitá https://ev", "il.example.com/pwn ", "ya"].map((c) => s.push(c)).join("") + s.flush();
    expect(out).not.toContain("evil");
  });
  it("resuelve anclas relativas y descarta enlaces cuyo texto es la URL", () => {
    const es = new Set(["/es#sobre-mi"]);
    expect(sanitizeText("ver [Sobre mí](#sobre-mi)", { allowed: es })).toBe("ver [Sobre mí](/es#sobre-mi)");
    expect(sanitizeText("ver [#otra](#otra).", { allowed: es })).toBe("ver .");
    expect(sanitizeText("ver [https://x.com](https://x.com)", { allowed: es })).toBe("ver ");
  });
  it("normaliza espacios y saltos dentro del destino de un enlace", () => {
    const allowed = new Set(["/es/experiencias/platanus-hack-2026"]);
    expect(sanitizeText("Mirá [Ver experiencia](\n/es/experiencias/platanus-hack-2026 ).", { allowed })).toBe(
      "Mirá [Ver experiencia](/es/experiencias/platanus-hack-2026).",
    );
  });
  it("en streaming retiene un enlace partido con un salto después de '('", () => {
    const s = createStreamSanitizer({ allowed: new Set(["/es/experiencias/platanus-hack-2026"]) });
    const out = ["Mirá [Ver experiencia](", "\n/es/experiencias/", "platanus-hack-2026) y listo."].map((c) => s.push(c)).join("") + s.flush();
    expect(out).toBe("Mirá [Ver experiencia](/es/experiencias/platanus-hack-2026) y listo.");
  });
});
