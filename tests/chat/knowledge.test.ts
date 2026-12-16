import { describe, expect, it } from "vitest";
import { getAllowedUrls, getEntityTerms, getKnowledge } from "@/lib/chat/knowledge";
import { experiences } from "@/data/experiences";
import { projects } from "@/data/projects";
import { certifications } from "@/data/certifications";
import { socialLinks } from "@/data/social-links";
import { profileTopics } from "@/data/chat/topics";

const byId = (locale: "es" | "en", id: string) => getKnowledge(locale).find((r) => r.id === id);

describe("base de conocimiento", () => {
  it.each(["es", "en"] as const)("solo identifica el proyecto actual confirmado (%s)", (locale) => {
    const current = byId(locale, "current-work")!;
    expect(current.relatedProjects).toEqual(["enjambre"]);
    expect(current.links.map((l) => l.href)).toEqual([locale === "es" ? "/es/proyectos/enjambre" : "/projects/enjambre"]);
    expect(current.content.match(/ENJAMBRE/g)).toHaveLength(1);
    expect(current.content).toContain("2027");
    expect(current.content).toMatch(/simula/i);
    expect(current.content).toMatch(/telemetr/i);
    expect(current.content).toMatch(/comunicación entre sistemas|communication between systems/i);
    expect(current.content).toMatch(/coordinación de múltiples drones|coordination of multiple drones/i);
    expect(current.content).toMatch(/proyectos personales|personal projects/i);
    expect(current.content).toMatch(/inteligencia artificial|artificial intelligence/i);
    expect(byId(locale, "experience:rally-2026")!.content).toMatch(/Evento finalizado|Past event/);
    expect(byId(locale, "project:electrolive")!.content).toMatch(/concept/i);
    expect(JSON.stringify([getKnowledge(locale), getEntityTerms(), ...getAllowedUrls(locale)])).not.toMatch(/showroom/i);
  });

  it("cada área apunta a evidencia publicada en ambos idiomas", () => {
    for (const locale of ["es", "en"] as const) {
      const ids = new Set(getKnowledge(locale).map((r) => r.id));
      for (const topic of profileTopics) {
        for (const id of topic.evidence) expect(ids.has(id), id).toBe(true);
      }
    }
  });
  it("se arma desde los datos publicados del portfolio, en ambos idiomas", () => {
    for (const locale of ["es", "en"] as const) {
      const records = getKnowledge(locale);
      expect(records.length).toBeGreaterThan(30);
      for (const e of experiences.filter((x) => x.published)) expect(byId(locale, `experience:${e.id}`)).toBeDefined();
      for (const p of projects.filter((x) => x.published)) expect(byId(locale, `project:${p.id}`)).toBeDefined();
      for (const c of certifications.filter((x) => x.published)) expect(byId(locale, `certification:${c.id}`)).toBeDefined();
    }
  });

  it("no incluye borradores (investigación cuántica, Stanford, Expo Empleo)", () => {
    const ids = getKnowledge("es").map((r) => r.id);
    for (const e of experiences.filter((x) => !x.published)) expect(ids).not.toContain(`experience:${e.id}`);
    const all = getKnowledge("es").map((r) => r.content).join("\n");
    expect(all).not.toMatch(/computaci[oó]n cu[aá]ntica/i);
    expect(all).not.toMatch(/DeepMind/i);
  });

  it("cada registro tiene los campos requeridos", () => {
    for (const r of getKnowledge("en")) {
      expect(r.id).toBeTruthy();
      expect(r.category).toBeTruthy();
      expect(r.title).toBeTruthy();
      expect(r.content.length).toBeGreaterThan(20);
      expect(Array.isArray(r.keywords)).toBe(true);
      expect(Array.isArray(r.relatedProjects)).toBe(true);
      expect(Array.isArray(r.sources)).toBe(true);
      expect(r.updatedAt).toMatch(/^\d{4}/);
      expect(r.published).toBe(true);
    }
  });

  it("contiene los reconocimientos verificados", () => {
    const es = byId("es", "recognitions")!.content;
    expect(es).toContain("1.º puesto en Innovación");
    expect(es).toContain("8.º puesto a nivel nacional");
    expect(es).toContain("1.º en la votación del público");
    expect(es).toContain("3.º puesto");
    const en = byId("en", "recognitions")!.content;
    expect(en).toContain("403 of 1,176 votes");
  });

  it("los enlaces son https o rutas internas válidas del sitio", () => {
    const internal = /^\/(es\/(experiencias|proyectos)\/[a-z0-9-]+|es#[a-z-]+|(experiences|projects)\/[a-z0-9-]+|#[a-z-]+|certificates\/[a-z0-9-]+\.pdf)$/;
    for (const locale of ["es", "en"] as const) {
      for (const r of getKnowledge(locale)) {
        for (const link of r.links) {
          if (link.internal) expect(link.href).toMatch(internal);
          else expect(link.href).toMatch(/^(https:\/\/|mailto:)/);
        }
      }
    }
  });

  it("las páginas internas enlazadas existen (hasPage)", () => {
    for (const r of getKnowledge("es")) {
      for (const link of r.links.filter((l) => l.internal && !l.href.includes("#") && !l.href.startsWith("/certificates/"))) {
        const slug = link.href.split("/").pop()!;
        const exists = experiences.some((e) => e.hasPage && e.published && e.slug === slug) || projects.some((p) => p.hasPage && p.published && p.slug === slug);
        expect(exists, link.href).toBe(true);
      }
    }
  });

  it.each(["es", "en"] as const)("incluye la credencial publicada de NASA en %s", (locale) => {
    const nasa = byId(locale, "certification:nasa-open-science-101");
    expect(byId(locale, "certifications")?.content).toContain("NASA Open Science 101");
    expect(nasa?.links).toEqual(expect.arrayContaining([
      expect.objectContaining({ href: expect.stringMatching(/^https:\/\/www\.credly\.com\/badges\//) }),
      expect.objectContaining({ href: "/certificates/nasa-open-science-101.pdf", internal: true }),
    ]));
  });

  it("no contiene datos privados", () => {
    const all = [...getKnowledge("es"), ...getKnowledge("en")].map((r) => `${r.content} ${r.links.map((l) => l.href).join(" ")}`).join("\n");
    expect(all).not.toMatch(/\b\d{2}\.?\d{3}\.?\d{3}\b/); // DNI
    expect(all).not.toMatch(/\+?54\s?9?\s?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{4}/); // teléfonos
    // Solo el correo publicado en Contacto; ningún otro correo personal.
    const emails = new Set((all.match(/[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi) ?? []).map((e) => e.toLowerCase()));
    expect(emails).toEqual(new Set(socialLinks.email ? [socialLinks.email.handle] : []));
    expect(all).not.toMatch(/password|contraseña/i);
  });

  it("la lista de URLs autorizadas incluye perfiles, repos y fuentes", () => {
    const allowed = getAllowedUrls("es");
    expect(allowed.has("https://github.com/Lucasaboredo")).toBe(true);
    expect(allowed.has("https://linkedin.com/in/luca-saboredo-066b242a8")).toBe(true);
    expect(allowed.has("https://hack.platan.us/26-ar/vote/knowahuman")).toBe(true);
    expect(allowed.has("/es/experiencias/enjambre")).toBe(true);
  });

  it("el registro de formación tiene las fechas correctas", () => {
    const edu = byId("es", "education")!.content;
    expect(edu).toContain("Licenciatura en Sistemas de Información");
    expect(edu).not.toMatch(/UADER|Entre Ríos/);
    expect(edu).toContain("2023");
    expect(edu).toContain("2027");
    expect(edu).toContain("Analista en Sistemas (2026)");
  });
});
