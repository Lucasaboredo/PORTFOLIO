import "server-only";

import { experiences } from "@/data/experiences";
import { projects } from "@/data/projects";
import { clients } from "@/data/clients";
import { certifications } from "@/data/certifications";
import { education } from "@/data/education";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { technologies } from "@/data/technologies";
import { currentActivity } from "@/data/chat/current-activity";
import { extraKnowledge, KNOWLEDGE_REVISION } from "@/data/chat/knowledge";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { formatDate, l, ll, techLabel } from "@/lib/utils";
import type { ExternalLink, Localized, ProjectStatus } from "@/types";
import type { ChatLink, ChatLocale } from "./shared";
import { normalizeUrl } from "./knowledge-urls";

export { normalizeUrl };

/**
 * Base de conocimiento de Ask Luca.
 * ------------------------------------------------------------------
 * Se arma a partir de los mismos datos que muestra el portfolio
 * (src/data/*), así que se actualiza sola cuando cambian. Solo entran
 * registros publicados. El conocimiento complementario vive en
 * src/data/chat/knowledge.ts.
 */

export type KnowledgeCategory =
  | "profile"
  | "education"
  | "experience"
  | "recognition"
  | "project"
  | "professional"
  | "certification"
  | "technology"
  | "contact"
  | "assistant";

export interface KnowledgeRecord {
  id: string;
  category: KnowledgeCategory;
  title: string;
  content: string;
  /** Términos de búsqueda extra (nombres, sinónimos, tecnologías). */
  keywords: string[];
  relatedProjects: string[];
  technologyInventory?: string[];
  sources: { label: string; url: string }[];
  /** Enlaces verificados, en orden de utilidad (el interno primero). */
  links: ChatLink[];
  updatedAt: string;
  published: boolean;
}

/* ------------------------------------------------------------------ */
/* Rutas internas                                                      */
/* ------------------------------------------------------------------ */

const prefix = (locale: ChatLocale) => (locale === "es" ? "/es" : "");

export const internalPath = {
  experience: (slug: string, locale: ChatLocale) =>
    `${prefix(locale)}/${locale === "es" ? "experiencias" : "experiences"}/${slug}`,
  project: (slug: string, locale: ChatLocale) => `${prefix(locale)}/${locale === "es" ? "proyectos" : "projects"}/${slug}`,
  section: (id: string, locale: ChatLocale) => (locale === "es" ? `/es#${id}` : `/#${id}`),
};

/* ------------------------------------------------------------------ */
/* Textos                                                              */
/* ------------------------------------------------------------------ */

const T = {
  viewExperience: { es: "Ver experiencia", en: "View experience" },
  viewProject: { es: "Ver proyecto", en: "View project" },
  projectsSection: { es: "Proyectos en el portfolio", en: "Projects on the portfolio" },
  workSection: { es: "Trabajo profesional", en: "Professional work" },
  trajectorySection: { es: "Formación y certificaciones", en: "Education and certifications" },
  aboutSection: { es: "Sobre Luca", en: "About Luca" },
  contactSection: { es: "Contacto", en: "Contact" },
  experiencesSection: { es: "Experiencias", en: "Experiences" },
  linkedinPost: { es: "Publicación de LinkedIn", en: "LinkedIn post" },
  credential: { es: "Credencial", en: "Credential" },
} satisfies Record<string, Localized>;

// El desarrollo actual se confirma exclusivamente en current-work.
const PROJECT_STATUS: Record<Exclude<ProjectStatus, "in-development">, Localized> = {
  prototype: { es: "prototipo", en: "prototype" },
  completed: { es: "completado", en: "completed" },
  concept: { es: "concepto", en: "concept" },
  "early-stage": { es: "etapa inicial", en: "early stage" },
  planning: { es: "en planificación", en: "planning" },
  academic: { es: "proyecto académico", en: "academic project" },
};

const CERT_CATEGORY: Record<string, Localized> = {
  certification: { es: "certificación", en: "certification" },
  course: { es: "curso completado", en: "completed course" },
  participation: { es: "certificado de participación", en: "certificate of participation" },
};

const line = (label: string, value: string | undefined | false) => (value ? `${label}: ${value}` : "");
const join = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n");
const techs = (items: string[] | undefined, locale: ChatLocale) => (items ?? []).map((t) => techLabel(t, locale)).join(", ");

const ext = (link: ExternalLink, locale: ChatLocale): ChatLink => ({ label: l(link.label, locale), href: link.href, internal: false });

/* ------------------------------------------------------------------ */
/* Constructores por tipo de dato                                     */
/* ------------------------------------------------------------------ */

function profileRecords(locale: ChatLocale): KnowledgeRecord[] {
  const es = locale === "es";
  const social: ChatLink[] = [
    { label: "GitHub", href: socialLinks.github.href, internal: false },
    { label: "LinkedIn", href: socialLinks.linkedin.href, internal: false },
    ...(socialLinks.email ? [{ label: socialLinks.email.label, href: socialLinks.email.href, internal: false }] : []),
  ];

  const who: KnowledgeRecord = {
    id: "profile",
    category: "profile",
    title: es ? "Quién es Luca Saboredo" : "Who Luca Saboredo is",
    content: join(
      `${profile.name} — ${l(profile.role, locale)}.`,
      l(profile.intro.description, locale),
      l(profile.intro.body, locale),
      ...ll(profile.about.paragraphs, locale),
      line(es ? "Intereses profesionales" : "Professional interests", ll(profile.about.interests, locale).join(", ")),
    ),
    keywords: ["luca", "saboredo", "quien", "who", "perfil", "profile", "sobre", "about", "presentacion", "bio", "intereses", "interests", "desarrollador", "developer"],
    relatedProjects: [],
    sources: [],
    links: [{ label: l(T.aboutSection, locale), href: internalPath.section(SECTION_IDS.about, locale), internal: true }],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };

  const contact: KnowledgeRecord = {
    id: "contact",
    category: "contact",
    title: es ? "Contacto y enlaces públicos" : "Contact and public links",
    content: join(
      es
        ? "Los canales públicos para contactar a Luca son LinkedIn y GitHub."
        : "Luca's public contact channels are LinkedIn and GitHub.",
      `GitHub: ${socialLinks.github.href} (${socialLinks.github.handle})`,
      `LinkedIn: ${socialLinks.linkedin.href}`,
      socialLinks.email
        ? `Email: ${socialLinks.email.handle}`
        : es
          ? "El portfolio no publica un correo electrónico."
          : "The portfolio doesn't publish an email address.",
    ),
    keywords: ["contacto", "contactar", "contact", "reach", "github", "linkedin", "email", "correo", "mail", "redes", "social", "perfil", "repositorios", "repos", "codigo", "code"],
    relatedProjects: [],
    sources: [],
    links: [...social, { label: l(T.contactSection, locale), href: internalPath.section(SECTION_IDS.contact, locale), internal: true }],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };

  return [who, contact];
}

function educationRecord(locale: ChatLocale): KnowledgeRecord {
  const es = locale === "es";
  const start = education.period.replace(/[^\d]/g, "");
  return {
    id: "education",
    category: "education",
    title: es ? "Formación académica" : "Education",
    content: join(
      l(currentActivity.studies, locale),
      line(es ? "Inicio" : "Started", start),
      line(
        es ? "Título intermedio" : "Intermediate degree",
        `${l(education.intermediate.title, locale)} (${education.intermediate.year})`,
      ),
    ),
    keywords: ["formacion", "educacion", "education", "estudios", "estudia", "study", "studies", "universidad", "university", "carrera", "degree", "licenciatura", "analista", "titulo", "graduate", "academico", "academic", "facultad"],
    relatedProjects: [],
    sources: [],
    links: [{ label: l(T.trajectorySection, locale), href: internalPath.section(SECTION_IDS.journey, locale), internal: true }],
    updatedAt: currentActivity.updatedAt,
    published: true,
  };
}

function experienceRecords(locale: ChatLocale): KnowledgeRecord[] {
  const es = locale === "es";
  return experiences
    .filter((e) => e.published)
    .map((e) => {
      const members = e.team?.members?.map((m) => m.name).join(", ");
      const recognitions = (e.recognitions ?? [])
        .map((r) => [l(r.title, locale), r.detail && l(r.detail, locale), r.figure && l(r.figure, locale)].filter(Boolean).join(" — "))
        .join("; ");
      const links: ChatLink[] = [
        ...(e.hasPage ? [{ label: l(T.viewExperience, locale), href: internalPath.experience(e.slug, locale), internal: true }] : []),
        ...(e.linkedinPosts ?? []).map((p) => ({ label: l(T.linkedinPost, locale), href: p.url, internal: false })),
        ...(e.links ?? []).map((k) => ext(k, locale)),
      ];
      return {
        id: `experience:${e.id}`,
        category: "experience",
        title: l(e.title, locale),
        content: join(
          `${l(e.title, locale)} (${l(e.event, locale)}).`,
          e.status === "completed" && (es ? "Evento finalizado." : "Past event."),
          line(es ? "Fecha" : "Date", l(e.dateLabel, locale)),
          line(es ? "Lugar" : "Location", [l(e.venue, locale), l(e.location, locale)].filter(Boolean).join(", ")),
          line(es ? "Organiza" : "Organizer", e.organization),
          line(es ? "Proyecto" : "Project", e.projectName),
          line(es ? "Equipo" : "Team", [e.team?.name, e.team?.track].filter(Boolean).join(" · ")),
          line(es ? "Integrantes" : "Members", members),
          l(e.summary, locale),
          ...ll(e.story, locale),
          line(es ? "Participación de Luca, en sus palabras" : "Luca's role, in his own words", l(e.participation, locale)),
          line(es ? "Tecnologías" : "Technologies", techs(e.technologies, locale)),
          line(es ? "Reconocimientos" : "Recognitions", recognitions),
        ),
        keywords: [
          e.shortTitle,
          l(e.event, "es"),
          l(e.event, "en"),
          e.projectName ?? "",
          e.team?.name ?? "",
          e.organization ?? "",
          e.slug,
          ...(e.categories ?? []),
          ...(e.technologies ?? []),
          ...(e.team?.members?.map((m) => m.name) ?? []),
          "experiencia",
          "experience",
          "evento",
          "event",
        ].filter(Boolean),
        relatedProjects: e.relatedProjects ?? [],
        technologyInventory: e.technologies?.map((technology) => techLabel(technology, locale)),
        sources: (e.sources ?? []).map((s) => ({ label: s.label, url: s.url })),
        links,
        updatedAt: e.date || KNOWLEDGE_REVISION,
        published: true,
      } satisfies KnowledgeRecord;
    });
}

function recognitionsRecord(locale: ChatLocale): KnowledgeRecord {
  const es = locale === "es";
  const items = experiences
    .filter((e) => e.published && e.recognitions?.length)
    .flatMap((e) =>
      (e.recognitions ?? []).map(
        (r) =>
          `- ${l(r.title, locale)} — ${l(e.title, locale)}${e.projectName ? ` (${e.projectName})` : ""}${r.detail ? `. ${l(r.detail, locale)}` : ""}${r.figure ? `. ${l(r.figure, locale)}` : ""}`,
      ),
    );
  const withRec = experiences.filter((e) => e.published && e.recognitions?.length);
  return {
    id: "recognitions",
    category: "recognition",
    title: es ? "Reconocimientos y competencias" : "Recognitions and competitions",
    content: join(es ? "Reconocimientos verificados de Luca:" : "Luca's verified recognitions:", ...items),
    keywords: ["premio", "premios", "gano", "ganaste", "ganador", "reconocimiento", "reconocimientos", "competencia", "competencias", "puesto", "award", "awards", "won", "win", "winner", "prize", "place", "competition", "competitions", "hackathon", "hackathons", "logros", "achievements"],
    relatedProjects: withRec.flatMap((e) => e.relatedProjects ?? []),
    sources: [],
    links: withRec
      .filter((e) => e.hasPage)
      .map((e) => ({ label: e.shortTitle, href: internalPath.experience(e.slug, locale), internal: true })),
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };
}

function projectRecords(locale: ChatLocale): KnowledgeRecord[] {
  const es = locale === "es";
  return projects
    .filter((p) => p.published)
    .map((p) => {
      const exp = p.experienceId ? experiences.find((e) => e.id === p.experienceId && e.published) : undefined;
      const links: ChatLink[] = [
        ...(p.hasPage ? [{ label: l(T.viewProject, locale), href: internalPath.project(p.slug, locale), internal: true }] : []),
        ...(exp?.hasPage ? [{ label: l(T.viewExperience, locale), href: internalPath.experience(exp.slug, locale), internal: true }] : []),
        ...(p.links ?? []).map((k) => ext(k, locale)),
      ];
      if (!links.some((k) => k.internal)) {
        links.push({ label: l(T.projectsSection, locale), href: internalPath.section(SECTION_IDS.projects, locale), internal: true });
      }
      return {
        id: `project:${p.id}`,
        category: p.categories.includes("professional") ? "professional" : "project",
        title: p.name,
        content: join(
          `${p.name}: ${l(p.tagline, locale)}`,
          l(p.description, locale),
          ...ll(p.highlights, locale).map((h) => `- ${h}`),
          line(es ? "Etapa documentada" : "Documented stage", p.status && p.status !== "in-development" && l(PROJECT_STATUS[p.status], locale)),
          line(es ? "Año" : "Year", p.year),
          line(es ? "Contexto" : "Context", l(p.context, locale) || (exp && l(exp.title, locale))),
          line(es ? "Tecnologías" : "Technologies", techs(p.technologies, locale)),
          line(es ? "Aclaración" : "Note", l(p.disclaimer, locale)),
          p.links?.some((k) => k.kind === "repo")
            ? ""
            : es
              ? "No hay un repositorio público enlazado para este proyecto."
              : "There is no public repository linked for this project.",
        ),
        keywords: [p.name, p.slug, ...p.categories, ...p.technologies, "proyecto", "project", exp?.shortTitle ?? ""].filter(Boolean),
        relatedProjects: [p.id],
        technologyInventory: p.technologies.map((technology) => techLabel(technology, locale)),
        sources: [],
        links,
        updatedAt: p.year || KNOWLEDGE_REVISION,
        published: true,
      } satisfies KnowledgeRecord;
    });
}

function projectOverview(locale: ChatLocale): KnowledgeRecord {
  const es = locale === "es";
  const featured = projects.filter((p) => p.published && p.featured && !p.categories.includes("professional") &&
    p.status !== "concept" && p.status !== "planning");
  return {
    id: "projects",
    category: "project",
    title: es ? "Proyectos destacados" : "Featured projects",
    content: join(...featured.map((p) => {
      const stage = p.status && p.status !== "in-development" ? ` (${l(PROJECT_STATUS[p.status], locale)})` : "";
      return `- ${p.name}${stage}: ${l(p.tagline, locale)}. ${l(p.description, locale)}`;
    })),
    keywords: ["proyecto", "proyectos", "project", "projects", "destacados", "featured"],
    relatedProjects: featured.map((p) => p.id),
    sources: [],
    links: [
      ...featured.filter((p) => p.hasPage).map((p) => ({ label: p.name, href: internalPath.project(p.slug, locale), internal: true })),
      { label: l(T.projectsSection, locale), href: internalPath.section(SECTION_IDS.projects, locale), internal: true },
    ],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };
}

function professionalRecords(locale: ChatLocale): KnowledgeRecord[] {
  const es = locale === "es";
  const published = clients.filter((c) => c.published);
  const workLink: ChatLink = { label: l(T.workSection, locale), href: internalPath.section(SECTION_IDS.work, locale), internal: true };

  const overview: KnowledgeRecord = {
    id: "professional",
    category: "professional",
    title: es ? "Trabajo profesional" : "Professional work",
    content: join(
      es
        ? "Sitios y tiendas que Luca desarrolló para clientes:"
        : "Sites and stores Luca built for clients:",
      ...published.map((c) => `- ${c.name} (${l(c.sector, locale)}): ${l(c.description, locale)}`),
    ),
    keywords: ["profesional", "professional", "clientes", "clients", "trabajos", "work", "freelance", "sitios", "sites", "tiendas", "stores", "ecommerce", "web", ...published.map((c) => c.name)],
    relatedProjects: [],
    sources: [],
    links: [workLink],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };

  const each = published.map(
    (c) =>
      ({
        id: `professional:${c.id}`,
        category: "professional",
        title: c.name,
        content: join(
          `${c.name} — ${l(c.sector, locale)}.`,
          l(c.description, locale),
          l(c.note, locale),
          ...ll(c.scope, locale).map((s) => `- ${s}`),
          ...ll(c.highlights, locale).map((h) => `- ${h}`),
          line("Stack", c.stack?.join(", ")),
          l(c.credit, locale),
        ),
        keywords: [c.name, c.id, ...(c.stack ?? []), "cliente", "client", "sitio", "site", "profesional", "professional"],
        relatedProjects: [],
        sources: [],
        links: [
          workLink,
          ...c.links.map((k) => ({ label: k.label, href: k.href, internal: false })),
          ...(c.linkedinPosts ?? []).map((p) => ({ label: l(T.linkedinPost, locale), href: p.url, internal: false })),
        ],
        updatedAt: KNOWLEDGE_REVISION,
        published: true,
      }) satisfies KnowledgeRecord,
  );

  return [overview, ...each];
}

function certificationRecords(locale: ChatLocale): KnowledgeRecord[] {
  const es = locale === "es";
  const published = certifications.filter((c) => c.published);
  const section: ChatLink = { label: l(T.trajectorySection, locale), href: internalPath.section(SECTION_IDS.journey, locale), internal: true };
  const describe = (c: (typeof published)[number]) =>
    join(
      `${l(c.name, locale)} — ${c.issuer}${c.partner ? ` (${es ? "con contenido de" : "with content by"} ${c.partner})` : ""}.`,
      line(es ? "Tipo" : "Type", l(CERT_CATEGORY[c.category], locale)),
      line(es ? "Fecha" : "Date", formatDate(c.date, locale)),
      l(c.description, locale),
      line(es ? "ID de credencial" : "Credential ID", c.credentialId),
      line(es ? "Incluye" : "Includes", c.includes?.map((i) => l(i, locale)).join(", ")),
      c.credentialUrl
        ? ""
        : es
          ? "El portfolio no tiene un enlace público de verificación para esta credencial."
          : "The portfolio has no public verification link for this credential.",
    );

  const overview: KnowledgeRecord = {
    id: "certifications",
    category: "certification",
    title: es ? "Certificaciones y cursos" : "Certifications and courses",
    content: join(es ? "Certificaciones y cursos verificados:" : "Verified certifications and courses:", ...published.map((c) => `- ${describe(c).replace(/\n/g, " · ")}`)),
    keywords: ["certificacion", "certificaciones", "certificado", "certificados", "certification", "certifications", "certificate", "cursos", "courses", "credencial", "credential", "cisco", "santander", "google", "ciberseguridad", "cybersecurity"],
    relatedProjects: [],
    sources: [],
    links: [section],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };

  const each = published.map(
    (c) =>
      ({
        id: `certification:${c.id}`,
        category: "certification",
        title: l(c.name, locale),
        content: describe(c),
        keywords: [l(c.name, "es"), l(c.name, "en"), c.issuer, c.partner ?? "", "certificacion", "certification", "credencial", "credential"].filter(Boolean),
        relatedProjects: [],
        sources: [],
        links: [
          ...(c.credentialUrl ? [{ label: l(T.credential, locale), href: c.credentialUrl, internal: false }] : []),
          ...(c.certificateUrl ? [{ label: l(c.name, locale), href: c.certificateUrl, internal: true }] : []),
          ...(c.linkedinPost ? [{ label: l(T.linkedinPost, locale), href: c.linkedinPost.url, internal: false }] : []),
          section,
        ],
        updatedAt: c.date || KNOWLEDGE_REVISION,
        published: true,
      }) satisfies KnowledgeRecord,
  );

  return [overview, ...each];
}

function technologyRecords(locale: ChatLocale): KnowledgeRecord[] {
  const es = locale === "es";
  const usage = (tech: string) => {
    const t = tech.toLowerCase();
    const inProjects = projects
      .filter((p) => p.published && p.status !== "concept" && p.status !== "planning" && p.technologies.some((x) => x.toLowerCase() === t))
      .map((p) => p.name);
    const inExperiences = experiences
      .filter((e) => e.published && e.technologies?.some((x) => x.toLowerCase() === t))
      .map((e) => e.projectName ?? e.shortTitle);
    const inClients = clients.filter((c) => c.published && c.stack?.some((x) => x.toLowerCase().includes(t))).map((c) => c.name);
    return [...new Set([...inProjects, ...inExperiences, ...inClients])];
  };

  const overview: KnowledgeRecord = {
    id: "technologies",
    category: "technology",
    title: es ? "Tecnologías que usa" : "Technologies he uses",
    content: join(
      es
        ? "Tecnologías usadas por Luca en sus proyectos, agrupadas por área (el portfolio no asigna niveles ni porcentajes):"
        : "Technologies Luca has used in his projects, grouped by area (the portfolio doesn't assign levels or percentages):",
      ...technologies.map((g) => `- ${l(g.label, locale)}: ${techs(g.items, locale)}`),
    ),
    keywords: ["tecnologias", "tecnologia", "technologies", "technology", "stack", "herramientas", "tools", "lenguajes", "languages", "habilidades", "skills", "sabe", "maneja", "usa", "utiliza", "uses", "knows"],
    relatedProjects: [],
    sources: [],
    links: [{ label: l(T.trajectorySection, locale), href: internalPath.section(SECTION_IDS.journey, locale), internal: true }],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  };

  const groups = technologies.map(
    (g) =>
      ({
        id: `technology:${g.id}`,
        category: "technology",
        title: `${es ? "Tecnologías" : "Technologies"} — ${l(g.label, locale)}`,
        content: join(
          `${l(g.label, locale)}: ${techs(g.items, locale)}.`,
          ...g.items
            .map((item) => {
              const used = usage(item);
              return used.length ? `- ${techLabel(item, locale)} ${es ? "se usó en" : "was used in"}: ${used.join(", ")}` : "";
            })
            .filter(Boolean),
        ),
        keywords: [...g.items, ...g.items.map((i) => techLabel(i, "en")), g.id, l(g.label, "es"), l(g.label, "en"), "tecnologia", "technology"],
        relatedProjects: [],
        sources: [],
        links: [],
        updatedAt: KNOWLEDGE_REVISION,
        published: true,
      }) satisfies KnowledgeRecord,
  );

  return [overview, ...groups];
}

function currentWorkRecord(locale: ChatLocale): KnowledgeRecord {
  const es = locale === "es";
  const { studies, mainProject, personal, updatedAt } = currentActivity;
  const project = projects.find((p) => p.published && p.id === mainProject.id);
  return {
    id: "current-work",
    category: "profile",
    title: es ? "En qué está trabajando actualmente" : "What he's currently working on",
    content: join(
      project && (es ? `Su proyecto principal es ${project.name}.` : `His main project is ${project.name}.`),
      project && l(mainProject.progress, locale),
      l(studies, locale),
      l(personal, locale),
    ),
    keywords: ["actividad", "actualmente", "ahora", "actual", "hoy", "trabajando", "activo", "principal", "current", "currently", "now", "working", "today", "active", "main", "focus"],
    relatedProjects: project ? [project.id] : [],
    sources: [],
    links: project?.hasPage
      ? [{ label: project.name, href: internalPath.project(project.slug, locale), internal: true }]
      : [],
    updatedAt,
    published: true,
  };
}

function extraRecords(locale: ChatLocale): KnowledgeRecord[] {
  return extraKnowledge
    .filter((r) => r.published)
    .map((r) => ({
      id: r.id,
      category: r.category,
      title: l(r.title, locale),
      content: ll(r.content, locale).join("\n"),
      keywords: r.keywords,
      relatedProjects: r.relatedProjects ?? [],
      sources: r.sources ?? [],
      links: (r.links ?? []).map((k) => ({ label: l(k.label, locale), href: k.href, internal: k.href.startsWith("/") })),
      updatedAt: r.updatedAt,
      published: true,
    }));
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

const cache = new Map<ChatLocale, KnowledgeRecord[]>();

/** Todos los registros publicados en un idioma (memoizado por proceso). */
export function getKnowledge(locale: ChatLocale): KnowledgeRecord[] {
  const hit = cache.get(locale);
  if (hit) return hit;
  const records = [
    ...profileRecords(locale),
    educationRecord(locale),
    currentWorkRecord(locale),
    recognitionsRecord(locale),
    ...experienceRecords(locale),
    projectOverview(locale),
    ...projectRecords(locale),
    ...professionalRecords(locale),
    ...certificationRecords(locale),
    ...technologyRecords(locale),
    ...extraRecords(locale),
  ].filter((r) => r.published);
  cache.set(locale, records);
  return records;
}

const allowedCache = new Map<ChatLocale, Set<string>>();

/** URLs que el asistente puede mostrar: las de los registros, sus fuentes y los perfiles públicos. */
export function getAllowedUrls(locale: ChatLocale): Set<string> {
  const hit = allowedCache.get(locale);
  if (hit) return hit;
  const set = new Set<string>();
  for (const r of getKnowledge(locale)) {
    for (const k of r.links) set.add(normalizeUrl(k.href));
    for (const s of r.sources) set.add(normalizeUrl(s.url));
  }
  allowedCache.set(locale, set);
  return set;
}

/** Nombres propios del perfil (proyectos, eventos, clientes, tecnologías): señal fuerte de pregunta relacionada. */
export function getEntityTerms(): string[] {
  const terms = new Set<string>();
  const add = (s?: string) => s && s.length > 1 && terms.add(s);
  for (const p of projects.filter((x) => x.published)) {
    add(p.name);
    p.technologies.forEach(add);
  }
  for (const e of experiences.filter((x) => x.published)) {
    add(e.shortTitle);
    add(e.projectName);
    add(e.team?.name);
    add(l(e.event, "es"));
    add(l(e.event, "en"));
    e.technologies?.forEach(add);
  }
  for (const c of clients.filter((x) => x.published)) add(c.name);
  for (const c of certifications.filter((x) => x.published)) {
    add(c.issuer);
    add(l(c.name, "es"));
  }
  technologies.forEach((g) => g.items.forEach(add));
  extraKnowledge.filter((r) => r.published && r.category === "project")
    .forEach((r) => r.keywords.filter((k) => /[A-Z]/.test(k)).forEach(add));
  ["Ask Luca", "Rally", "Platanus", "Cisco", "Santander", "TRAMA", "ITBA", "LOISIS"].forEach(add);
  return [...terms];
}

export const portfolioTechnologies = [...new Set(technologies.flatMap((group) => group.items))];
