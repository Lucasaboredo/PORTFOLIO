import type { ChatLocale } from "./shared";

/**
 * Preguntas sugeridas. El cliente muestra las iniciales; el servidor
 * propone las siguientes según lo que se recuperó en cada respuesta.
 * Solo usan nombres que existen en los datos publicados.
 */

export interface Suggestion {
  id: string;
  es: string;
  en: string;
}

export const STARTER_SUGGESTIONS: Suggestion[] = [
  { id: "who", es: "¿Quién es Luca?", en: "Who is Luca?" },
  { id: "awards", es: "¿Qué competencias ganó?", en: "What competitions has he won?" },
  { id: "current", es: "¿En qué está trabajando actualmente?", en: "What is he currently working on?" },
  { id: "enjambre", es: "¿Qué es ENJAMBRE?", en: "What is ENJAMBRE?" },
  { id: "enjambre-role", es: "¿Qué hiciste vos en ENJAMBRE?", en: "What did you do on ENJAMBRE?" },
  { id: "platanus", es: "¿Qué hizo en Platanus Hack?", en: "What did he do at Platanus Hack?" },
  { id: "tech", es: "¿Qué tecnologías utiliza?", en: "What technologies does he use?" },
  { id: "ai", es: "¿Tiene experiencia con inteligencia artificial?", en: "Does he have experience with AI?" },
  { id: "work", es: "¿Qué proyectos profesionales desarrolló?", en: "What professional projects has he built?" },
  { id: "certs", es: "¿Qué certificaciones tiene?", en: "What certifications does he have?" },
  { id: "education", es: "¿Cuál es su formación académica?", en: "What is his education?" },
  { id: "mobile", es: "¿Tiene experiencia desarrollando aplicaciones móviles?", en: "Has he built mobile apps?" },
  { id: "contact", es: "¿Cómo puedo contactarlo?", en: "How can I contact him?" },
  { id: "github", es: "¿Dónde puedo ver su GitHub?", en: "Where can I see his GitHub?" },
];

/** Sugerencias que siguen a cada tema (por id de registro o categoría). */
const FOLLOW_UPS: Record<string, string[]> = {
  "experience:rally-2026": ["enjambre-role", "enjambre-tech", "awards"],
  "experience:platanus-hack-2026": ["kah-tech", "awards", "ai"],
  "experience:desafio-ciudadania": ["stugo", "mobile", "awards"],
  "experience:trama-2026": ["electrolive", "awards", "work"],
  "project:enjambre": ["enjambre-role", "enjambre-tech", "rally"],
  "project:know-a-human": ["platanus", "kah-tech", "ai"],
  "project:stugo": ["desafio", "mobile", "ai"],
  "project:satellite-tracker": ["mobile", "tech", "github"],
  "project:agropulse": ["distributed", "tech", "github"],
  "project:electrolive": ["trama", "awards", "current"],
  recognition: ["enjambre", "platanus", "desafio"],
  professional: ["mayma", "tech", "contact"],
  "professional:mayma": ["work", "tech", "contact"],
  certification: ["education", "security", "tech"],
  education: ["certs", "current", "tech"],
  technology: ["ai", "mobile", "work"],
  contact: ["github", "work", "who"],
  profile: ["awards", "current", "work"],
  experience: ["awards", "current", "work"],
  project: ["tech", "github", "awards"],
};

const EXTRA: Suggestion[] = [
  { id: "enjambre-tech", es: "¿Cómo funciona PX4 en ENJAMBRE?", en: "How does PX4 work in ENJAMBRE?" },
  { id: "kah-tech", es: "¿Cómo funciona Know A Human?", en: "How does Know A Human work?" },
  { id: "rally", es: "¿Qué logró en el Rally de Innovación?", en: "What did he achieve at the Innovation Rally?" },
  { id: "stugo", es: "¿Qué es STUGO?", en: "What is STUGO?" },
  { id: "desafio", es: "¿Qué hizo en el Desafío CiudadanIA?", en: "What did he do at Desafío CiudadanIA?" },
  { id: "electrolive", es: "¿Qué es Electrolive?", en: "What is Electrolive?" },
  { id: "trama", es: "¿Qué hizo en el Bootcamp TRAMA?", en: "What did he do at the TRAMA Bootcamp?" },
  { id: "mayma", es: "¿Qué integraciones tiene Mayma Bikinis?", en: "What integrations does Mayma Bikinis have?" },
  { id: "distributed", es: "¿Trabajó con sistemas distribuidos?", en: "Has he worked with distributed systems?" },
  { id: "security", es: "¿Qué hizo en ciberseguridad?", en: "What has he done in cybersecurity?" },
];

const ALL = new Map([...STARTER_SUGGESTIONS, ...EXTRA].map((s) => [s.id, s]));

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ¿?¡!]/g, "")
    .trim();

/** Sugerencias iniciales: 4 (tres fijas y una que varía entre visitas). */
export function starterSuggestions(locale: ChatLocale, seed = Math.random()): string[] {
  const fixed = ["who", "enjambre-role", "awards"];
  const pool = STARTER_SUGGESTIONS.filter((s) => !fixed.includes(s.id));
  const start = Math.floor(seed * pool.length);
  const picks = [...fixed.map((id) => ALL.get(id)!), pool[start % pool.length]];
  return picks.map((s) => s[locale]);
}

/** Próximas sugerencias según los registros usados, sin repetir lo ya preguntado. */
export function nextSuggestions(
  locale: ChatLocale,
  usedRecords: { id: string; category: string }[],
  asked: string[],
  count = 3,
): string[] {
  const askedSet = new Set(asked.map(norm));
  const ids: string[] = [];
  for (const r of usedRecords) {
    for (const id of FOLLOW_UPS[r.id] ?? FOLLOW_UPS[r.category] ?? []) if (!ids.includes(id)) ids.push(id);
  }
  for (const s of STARTER_SUGGESTIONS) if (!ids.includes(s.id)) ids.push(s.id);
  const out: string[] = [];
  for (const id of ids) {
    const s = ALL.get(id);
    if (!s) continue;
    const text = s[locale];
    if (askedSet.has(norm(text)) || out.includes(text)) continue;
    out.push(text);
    if (out.length >= count) break;
  }
  return out;
}
