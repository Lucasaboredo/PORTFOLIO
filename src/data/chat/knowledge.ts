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

export const KNOWLEDGE_REVISION = "2026-12-11";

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
    id: "applied-data",
    category: "project",
    title: { es: "Experiencia con datos y análisis", en: "Experience with data and analysis" },
    content: {
      es: [
        "Trabajo profesional: Mayma Bikinis usa PostgreSQL en Neon para una tienda en producción desarrollada junto a Rafaela Sanna.",
        "Práctica: en Know A Human Luca se ocupó de la base de datos, la integración de servicios y las funciones de IA. El equipo usó Supabase y PostgreSQL. AgroPulse procesa telemetría simulada de humedad y temperatura con Redpanda, PostgreSQL y PostGIS. En Airports-NSQL el modelo de aeropuertos usa MongoDB y un índice geoespacial en Redis.",
        "Formación: probabilidad y estadística, bases de datos avanzadas, modelado y consultas SQL. En el trabajo académico Satellite Tracker procesa catálogos orbitales de CelesTrak, predice pasos y guarda datos en SQLite. DynamoDB figura en su stack.",
        "La experiencia documentada es de desarrollo con datos. El perfil no especifica años en Data ni un puesto profesional de Data Scientist o Data Engineer.",
      ],
      en: [
        "Professional work: Mayma Bikinis uses PostgreSQL on Neon for a production store built with Rafaela Sanna.",
        "Hands-on projects: on Know A Human, Luca handled the database, service integration and AI features. The team used Supabase and PostgreSQL. AgroPulse processes simulated humidity and temperature telemetry with Redpanda, PostgreSQL and PostGIS. Airports-NSQL models airports in MongoDB and indexes their locations in Redis.",
        "Academic background: probability and statistics, advanced databases, data modeling and SQL queries. His Satellite Tracker coursework processes CelesTrak orbital catalogs, predicts passes and caches data in SQLite. His stack also lists DynamoDB.",
        "The documented experience is in building software with data. The profile does not specify years in data or a professional Data Scientist or Data Engineer role.",
      ],
    },
    keywords: ["data", "análisis de datos", "analytics", "geoespacial", "estadística", "probability", "probabilidad", "PostGIS", "SQL", "modelado", "Airports-NSQL"],
    relatedProjects: ["agropulse", "satellite-tracker", "know-a-human"],
    links: [
      { label: { es: "Repositorio de AgroPulse", en: "AgroPulse repository" }, href: "https://github.com/Lucasaboredo/TP4_AgroPulse" },
      { label: { es: "Repositorio de aeropuertos", en: "Airports repository" }, href: "https://github.com/Lucasaboredo/Airports-NSQL" },
    ],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  },
  {
    id: "mobile-auth",
    category: "project",
    title: { es: "iBank — práctica de autenticación móvil", en: "iBank — mobile authentication coursework" },
    content: {
      es: ["Trabajo práctico de Arquitectura de Programación Móvil. iBank integra autenticación de Supabase con React Native, Expo y TypeScript. Separa las rutas públicas de las protegidas y valida formularios con Zod."],
      en: ["Mobile Programming Architecture coursework. iBank integrates Supabase authentication with React Native, Expo and TypeScript. It separates public and protected routes and validates forms with Zod."],
    },
    keywords: ["iBank", "BankSupabase", "autenticación", "authentication", "mobile"],
    links: [{ label: { es: "Repositorio de iBank", en: "iBank repository" }, href: "https://github.com/Lucasaboredo/BankSupabase" }],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  },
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
        "Groq procesa las consultas que necesitan una respuesta del modelo. Cuando se habilita el registro, el sitio guarda preguntas y respuestas con un identificador de sesión anónimo y enmascara correos y números sensibles.",
      ],
      en: [
        "Ask Luca is the portfolio's AI assistant. It isn't Luca: it answers about him using the public, verified information on the site.",
        "Groq processes questions that need a model response. When logging is enabled, the site stores questions and answers with an anonymous session ID and masks emails and sensitive numbers.",
      ],
    },
    keywords: ["asistente", "bot", "chatbot", "ask luca", "groq", "modelo", "assistant", "model", "privacidad", "privacy"],
    updatedAt: KNOWLEDGE_REVISION,
    published: true,
  },
];
