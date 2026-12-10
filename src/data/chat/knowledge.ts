import type { Localized, LocalizedList } from "@/types";

/**
 * ASK LUCA — CONOCIMIENTO COMPLEMENTARIO
 * ------------------------------------------------------------------
 * El asistente arma su base de conocimiento a partir de los datos del
 * portfolio (src/data/*). Acá va SOLO lo que no está en esos archivos
 * y es público y está autorizado por Luca.
 *
 * Reglas:
 * - Nada privado: DNI, domicilio, teléfono, datos de clientes,
 *   presupuestos, repos privados, conversaciones, salud.
 * - Cada enlace se agrega a la lista de enlaces autorizados: el asistente
 *   no puede mostrar URLs que no estén en la base.
 * - `published: false` deja el registro fuera sin borrarlo.
 * - Actualizá KNOWLEDGE_REVISION cuando cambies este archivo.
 */

export const KNOWLEDGE_REVISION = "2026-12-09";

export type ExtraCategory = "profile" | "contact" | "assistant" | "experience" | "project";

export interface ExtraRecord {
  id: string;
  category: ExtraCategory;
  title: Localized;
  content: LocalizedList;
  keywords: string[];
  relatedProjects?: string[];
  links?: { label: Localized; href: string }[];
  sources?: { label: string; url: string }[];
  updatedAt: string;
  published: boolean;
}

export const extraKnowledge: ExtraRecord[] = [
  {
    id: "extra-location",
    category: "profile",
    title: { es: "Ubicación general", en: "General location" },
    content: {
      es: ["Luca vive en la provincia de Entre Ríos, Argentina. No se comparte una ubicación más precisa."],
      en: ["Luca is based in the province of Entre Ríos, Argentina. No more precise location is shared."],
    },
    keywords: ["ubicacion", "donde vive", "vive", "entre rios", "argentina", "location", "where", "based", "lives", "pais", "country"],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  },
  {
    id: "extra-availability",
    category: "contact",
    title: { es: "Disponibilidad y propuestas", en: "Availability and proposals" },
    content: {
      es: [
        "El portfolio no publica información sobre disponibilidad laboral, tarifas ni presupuestos.",
        "Para propuestas laborales, colaboraciones o proyectos, lo indicado es escribirle directamente a Luca por LinkedIn. El asistente no puede aceptar ni negociar propuestas en su nombre.",
      ],
      en: [
        "The portfolio doesn't publish information about job availability, rates or quotes.",
        "For job offers, collaborations or projects, the right channel is to message Luca directly on LinkedIn. The assistant can't accept or negotiate proposals on his behalf.",
      ],
    },
    keywords: ["disponible", "disponibilidad", "contratar", "trabajo", "empleo", "busca trabajo", "freelance", "tarifa", "precio", "presupuesto", "hire", "hiring", "available", "availability", "job", "rate", "price", "quote", "propuesta", "proposal", "colaborar", "collaborate"],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  },
  {
    id: "extra-assistant",
    category: "assistant",
    title: { es: "Sobre Ask Luca", en: "About Ask Luca" },
    content: {
      es: [
        "Ask Luca es un asistente de inteligencia artificial del portfolio. No es Luca: responde sobre él a partir de la información pública y verificada del sitio.",
        "Las consultas se procesan con un proveedor externo de IA (Groq). El sitio no guarda el contenido de las conversaciones; solo registra métricas de uso agregadas.",
      ],
      en: [
        "Ask Luca is the portfolio's AI assistant. It isn't Luca: it answers about him using the public, verified information on the site.",
        "Questions are processed by an external AI provider (Groq). The site doesn't store conversation content; it only records aggregate usage metrics.",
      ],
    },
    keywords: ["asistente", "bot", "chatbot", "ask luca", "ia", "groq", "modelo", "assistant", "model", "privacidad", "privacy", "datos", "data"],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  },
];
