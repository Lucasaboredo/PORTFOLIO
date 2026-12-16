import { describe, expect, it } from "vitest";
import { getKnowledge } from "@/lib/chat/knowledge";
import { formatContext, normalize, retrieve, stem } from "@/lib/chat/retrieval";

const top = (q: string, locale: "es" | "en" = "es", context?: string) =>
  retrieve(q, getKnowledge(locale), { context }).results.map((r) => r.record.id);

describe("recuperación local", () => {
  it("normaliza acentos y nombres técnicos", () => {
    expect(normalize("¿Qué tecnologías usó en Node.js y C++?")).toBe("que tecnologias uso en nodejs y cpp");
    expect(stem("certificaciones")).toBe("certificacion");
    expect(stem("technologies")).toBe("technology");
  });

  it("encuentra experiencias por nombre de proyecto o evento", () => {
    expect(top("¿Qué es ENJAMBRE?").slice(0, 2)).toContain("project:enjambre");
    expect(top("¿Qué hizo en Platanus Hack?")[0]).toBe("experience:platanus-hack-2026");
    expect(top("What did he do at Platanus Hack?", "en")[0]).toBe("experience:platanus-hack-2026");
    expect(top("Contame sobre el Desafío CiudadanIA").slice(0, 2)).toContain("experience:desafio-ciudadania");
  });

  it("usa sinónimos: drones → ENJAMBRE", () => {
    expect(top("¿Trabajó con drones?").slice(0, 3)).toEqual(expect.arrayContaining(["project:enjambre"]));
  });

  it("recupera por separado el presente y los antecedentes solicitados", () => {
    expect(top("¿Qué hizo en el Rally y en qué trabaja ahora?")).toEqual(["current-work", "experience:rally-2026"]);
    expect(top("¿Qué estudia y en qué trabaja hoy?")).toEqual(["current-work", "education"]);
    expect(top("¿Qué estudia actualmente?")[0]).toBe("education");
    expect(top("¿En qué trabaja actualmente y qué hizo para clientes?")).toContain("professional");
    expect(top("¿Sigue activo STUGO?")).toEqual(["current-work", "project:stugo"]);
    expect(top("What is ENJAMBRE?", "en")).toContain("current-work");
  });

  it("prioriza la categoría pedida", () => {
    expect(top("¿Qué competencias ganó?")[0]).toBe("recognitions");
    expect(top("¿Qué certificaciones tiene?")[0]).toBe("certifications");
    expect(top("What certifications does he have?", "en")[0]).toBe("certifications");
    expect(top("¿Cuál es su formación académica?")[0]).toBe("education");
    expect(top("¿Cómo puedo contactarlo?")[0]).toBe("contact");
    expect(top("¿En qué está trabajando actualmente?")[0]).toBe("current-work");
    expect(top("¿Qué proyectos profesionales desarrolló?")[0]).toBe("professional");
  });

  it("para un catálogo general usa ejemplos destacados y conserva la formación si también se pide", () => {
    expect(top("QUE PROYECTOS TIENE")).toEqual(["projects"]);
    expect(top("¿Qué proyectos tiene y qué estudia?")).toEqual(expect.arrayContaining(["projects", "education"]));
  });

  it("encuentra tecnologías y dónde se usaron", () => {
    const ids = top("¿Tiene experiencia desarrollando aplicaciones móviles?");
    expect(ids.some((id) => ["technology:mobile", "project:stugo", "project:satellite-tracker", "project:ptah"].includes(id))).toBe(true);
    expect(top("¿Sabe PostgreSQL?")).toContain("technology:databases");
  });

  it("conserva las fichas de los proyectos mencionados al buscar sus repositorios", () => {
    const targetIds = ["project:enjambre", "project:know-a-human", "project:satellite-tracker"];
    const { results } = retrieve("¿Tiene algún repositorio?", getKnowledge("es"), {
      context: "ENJAMBRE Know A Human Satellite Tracker", topic: "contact", targetIds,
    });
    expect(results.map(({ record }) => record.id)).toEqual(expect.arrayContaining([...targetIds, "contact"]));
    expect(results.flatMap(({ record }) => record.links).map(({ href }) => href)).toEqual(expect.arrayContaining([
      "https://github.com/Lucasaboredo/Satellite_Tracker", "https://github.com/platanus-hack/platanus-hack-26-ar-team-24",
    ]));
  });

  it("encuentra el trabajo profesional de Mayma", () => {
    expect(top("¿Qué integraciones tiene Mayma Bikinis?")[0]).toBe("professional:mayma");
  });

  it("en un seguimiento usa la pregunta anterior como contexto", () => {
    expect(top("¿Y qué tecnologías usaron?", "es", "¿Qué es STUGO?").slice(0, 3)).toContain("project:stugo");
  });

  it("puntúa bajo lo que no tiene relación", () => {
    const r = retrieve("¿Cuál es la capital de Francia?", getKnowledge("es"));
    expect(r.topScore).toBeLessThan(4);
  });

  it("respeta el presupuesto de contexto", () => {
    const ctx = formatContext(getKnowledge("es"), 3000);
    expect(ctx.length).toBeLessThanOrEqual(3100);
  });
});
