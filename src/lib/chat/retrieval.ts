import type { KnowledgeCategory, KnowledgeRecord } from "./knowledge";

/**
 * Recuperación local de contexto (sin base vectorial).
 * ------------------------------------------------------------------
 * BM25 sobre título (x3), palabras clave (x2) y contenido, con
 * normalización de acentos, un stemming liviano ES/EN, sinónimos y
 * un impulso por categoría cuando la pregunta la nombra.
 * Con ~60 registros es instantáneo y no justifica embeddings.
 */

const STOPWORDS = new Set(
  (
    "a al algo algun alguna algunas alguno algunos ante antes como con contra cual cuales cuando de del desde donde dos el ella ellas ellos en entre era es esa esas ese eso esos esta estas este esto estos fue ha hay la las le les lo los mas me mi mis mucho muy no nos o os otra otro para pero por que quien se sea ser si sin sobre son su sus te tiene tienen tu tus un una uno unos y ya yo " +
    "hace hizo puede puedo podes podrias contame decime cuentame dime saber quiero queria gustaria mas " +
    "about all an and any are as at be been but by can could did do does for from had has have he her him his how i in is it its me my of on or our she so tell than that the their them there these they this to was we were what when where which who whom why will with would you your know give show"
  ).split(" "),
);

/** Normaliza: minúsculas, sin acentos, nombres técnicos unificados. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/c\+\+/g, " cpp ")
    .replace(/\b(node|next|three|satellite)\.js\b/g, "$1js")
    .replace(/[^a-z0-9ñ]+/g, " ")
    .trim();
}

/** Stemming mínimo para plurales y variantes frecuentes. */
export function stem(token: string): string {
  if (token.length <= 3) return token;
  // Verbos con pronombre: contactarlo → contactar, decime → deci.
  const enclitic = token.match(/^(.{4,}(?:ar|er|ir))(?:lo|la|le|los|las|les|me|te|nos)$/);
  if (enclitic) return enclitic[1];
  if (token.endsWith("ciones")) return token.slice(0, -2); // certificaciones → certificacion
  if (token.endsWith("siones")) return token.slice(0, -2);
  if (token.endsWith("ies") && token.length > 4) return `${token.slice(0, -3)}y`; // technologies → technology
  if (token.endsWith("ias")) return token.slice(0, -1); // tecnologias → tecnologia
  if (token.endsWith("es") && /[^aeiou]es$/.test(token) && token.length > 5) return token.slice(0, -2);
  if (token.endsWith("s") && !token.endsWith("ss")) return token.slice(0, -1);
  return token;
}

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

/** Sinónimos y términos relacionados (en forma normalizada). Se expanden con peso menor. */
const SYNONYMS: Record<string, string[]> = {
  dron: ["enjambre", "px4", "drone", "telemetria", "rally"],
  drone: ["enjambre", "px4", "dron", "telemetria", "rally"],
  enjambre: ["swarm", "dron", "rally", "loisis"],
  swarm: ["enjambre", "dron"],
  hackathon: ["hackaton", "competencia", "platanus", "rally"],
  hackaton: ["hackathon", "competencia", "platanus"],
  competencia: ["hackathon", "premio", "reconocimiento", "competition"],
  competition: ["hackathon", "award", "recognition", "competencia"],
  premio: ["reconocimiento", "award", "puesto", "gano"],
  gano: ["premio", "reconocimiento", "puesto", "won"],
  won: ["award", "recognition", "place", "premio"],
  win: ["award", "recognition", "place"],
  ia: ["ai", "inteligencia", "artificial", "llm", "agente"],
  ai: ["ia", "inteligencia", "artificial", "llm", "agent"],
  inteligencia: ["ia", "ai", "llm", "agente"],
  agente: ["agent", "ia", "know", "human"],
  agent: ["agente", "ai", "know", "human"],
  movil: ["mobile", "react", "native", "expo", "kotlin", "android", "app"],
  mobile: ["movil", "react", "native", "expo", "kotlin", "android", "app"],
  celular: ["movil", "mobile", "android", "app"],
  android: ["kotlin", "mobile", "movil", "app"],
  aplicacion: ["app", "mobile", "movil"],
  app: ["aplicacion", "mobile", "movil"],
  web: ["react", "nextjs", "sitio", "site"],
  certificacion: ["certificado", "credencial", "curso", "certification", "cisco"],
  certification: ["certificate", "credential", "course", "certificacion", "cisco"],
  certificado: ["certificacion", "credencial", "curso"],
  curso: ["certificacion", "course"],
  ciberseguridad: ["cybersecurity", "cisco", "security", "seguridad", "hacker", "sentinel"],
  cybersecurity: ["ciberseguridad", "cisco", "security", "hacker", "sentinel"],
  seguridad: ["ciberseguridad", "security", "sentinel"],
  security: ["ciberseguridad", "cybersecurity", "sentinel"],
  universidad: ["uader", "licenciatura", "carrera", "formacion"],
  university: ["uader", "degree", "education"],
  estudia: ["uader", "licenciatura", "formacion", "carrera"],
  estudio: ["uader", "licenciatura", "formacion", "carrera"],
  study: ["uader", "degree", "education"],
  carrera: ["licenciatura", "uader", "formacion", "degree"],
  formacion: ["educacion", "uader", "licenciatura", "education"],
  education: ["formacion", "uader", "degree"],
  cliente: ["profesional", "client", "mayma", "uruguai", "dure", "cofi"],
  client: ["professional", "cliente", "mayma", "uruguai", "dure", "cofi"],
  profesional: ["cliente", "professional", "freelance"],
  professional: ["client", "profesional", "freelance"],
  tienda: ["ecommerce", "mayma", "store"],
  ecommerce: ["tienda", "mayma", "store", "mercado", "pago"],
  pago: ["mercado", "mayma", "webhook"],
  contacto: ["contact", "linkedin", "github", "email"],
  contactar: ["contacto", "linkedin", "github"],
  contact: ["contacto", "linkedin", "github", "email"],
  correo: ["email", "contacto"],
  tecnologia: ["stack", "technology", "herramienta", "lenguaje"],
  technology: ["stack", "tecnologia", "tool", "language"],
  stack: ["tecnologia", "technology"],
  lenguaje: ["tecnologia", "language", "python", "typescript"],
  language: ["technology", "lenguaje", "python", "typescript"],
  habilidad: ["tecnologia", "skill", "stack"],
  skill: ["technology", "habilidad", "stack"],
  redes: ["network", "networking", "qo", "diagnostic"],
  network: ["redes", "networking", "qo", "diagnostic"],
  distribuido: ["distributed", "kafka", "mpi", "agropulse", "enjambre"],
  distributed: ["distribuido", "kafka", "mpi", "agropulse"],
  emprendimiento: ["trama", "electrolive", "entrepreneurship", "bootcamp"],
  entrepreneurship: ["trama", "electrolive", "emprendimiento", "bootcamp"],
  voz: ["stt", "tts", "voice", "stugo", "ptah"],
  voice: ["stt", "tts", "voz", "stugo", "ptah"],
  satelite: ["satellite", "tracker", "orbita"],
  satellite: ["satelite", "tracker", "orbit"],
  actualmente: ["actual", "current", "trabajando", "desarrollo"],
  current: ["currently", "actualmente", "working"],
  currently: ["current", "actualmente", "working"],
  ubicacion: ["vive", "entre", "rio", "location"],
  location: ["based", "entre", "rio", "ubicacion"],
  platano: ["platanus"],
  ciudadania: ["ciudadania", "stugo", "desafio"],
  cv: ["curriculum", "resume", "contacto"],
};

/** Categorías que una pregunta puede pedir explícitamente. */
const CATEGORY_TRIGGERS: { category: KnowledgeCategory; ids?: string[]; terms: string[] }[] = [
  { category: "recognition", terms: ["premio", "gano", "ganar", "gane", "ganaste", "reconocimiento", "competencia", "puesto", "award", "won", "win", "prize", "competition", "logro", "achievement", "hackathon"] },
  { category: "certification", terms: ["certificacion", "certificado", "curso", "credencial", "certification", "certificate", "course", "credential"] },
  { category: "education", terms: ["formacion", "educacion", "universidad", "carrera", "estudia", "estudio", "licenciatura", "titulo", "degree", "university", "education", "study", "academica", "academic"] },
  { category: "professional", terms: ["profesional", "cliente", "freelance", "professional", "client", "ecommerce", "tienda"] },
  { category: "technology", terms: ["tecnologia", "stack", "herramienta", "lenguaje", "habilidad", "technology", "tool", "language", "skill"] },
  { category: "contact", terms: ["contacto", "contactar", "contact", "email", "correo", "linkedin", "github", "reach", "hire", "contratar"] },
  { category: "profile", ids: ["current-work"], terms: ["actualmente", "ahora", "current", "currently", "now", "trabajando", "working"] },
  { category: "profile", ids: ["profile"], terms: ["quien", "who", "luca", "saboredo", "presentate", "bio", "perfil", "profile"] },
  { category: "experience", terms: ["experiencia", "experience", "evento", "event"] },
  { category: "project", terms: ["proyecto", "project", "app", "aplicacion", "portfolio"] },
  { category: "assistant", terms: ["asistente", "assistant", "bot", "chatbot", "groq", "privacidad", "privacy"] },
];

interface IndexedDoc {
  record: KnowledgeRecord;
  tf: Map<string, number>;
  length: number;
  /** Título normalizado, para detectar cuando la pregunta nombra el registro. */
  name: string;
  /** Nombres propios del registro (proyecto, equipo, tecnologías…). */
  aliases: string[];
}

interface Index {
  docs: IndexedDoc[];
  df: Map<string, number>;
  avgLength: number;
}

const indexCache = new WeakMap<KnowledgeRecord[], Index>();

function buildIndex(records: KnowledgeRecord[]): Index {
  const cached = indexCache.get(records);
  if (cached) return cached;
  const df = new Map<string, number>();
  const docs = records.map((record) => {
    const tokens = [
      ...Array(3).fill(tokenize(record.title)).flat(),
      ...Array(2).fill(tokenize(record.keywords.join(" "))).flat(),
      ...tokenize(record.content),
    ];
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    const aliases = record.keywords.filter((k) => /[A-Z]/.test(k) && k.length >= 4).map(normalize);
    return { record, tf, length: tokens.length, name: normalize(record.title), aliases };
  });
  const avgLength = docs.reduce((a, d) => a + d.length, 0) / Math.max(1, docs.length);
  const index = { docs, df, avgLength };
  indexCache.set(records, index);
  return index;
}

export interface RetrievalResult {
  results: { record: KnowledgeRecord; score: number }[];
  /** Puntaje léxico del mejor registro (sin impulsos de categoría). */
  topScore: number;
  /** Categorías pedidas explícitamente en la pregunta. */
  categories: KnowledgeCategory[];
}

export function expandQuery(query: string): { term: string; weight: number }[] {
  const base = tokenize(query);
  const out = new Map<string, number>();
  for (const t of base) out.set(t, Math.max(out.get(t) ?? 0, 1));
  for (const t of base) {
    for (const syn of SYNONYMS[t] ?? []) {
      const s = stem(syn);
      if (!out.has(s)) out.set(s, 0.45);
    }
  }
  return [...out].map(([term, weight]) => ({ term, weight }));
}

export function requestedCategories(query: string) {
  const tokens = new Set(tokenize(query));
  return CATEGORY_TRIGGERS.filter((c) => c.terms.some((t) => tokens.has(stem(t))));
}

/**
 * Devuelve los registros más relevantes para la pregunta.
 * `context` (p. ej. la pregunta anterior) suma términos con menos peso para los seguimientos.
 */
export function retrieve(
  query: string,
  records: KnowledgeRecord[],
  opts: { k?: number; context?: string; minScore?: number } = {},
): RetrievalResult {
  const { k = 5, context, minScore = 0.6 } = opts;
  const index = buildIndex(records);
  const terms = expandQuery(query);
  if (context) {
    for (const t of expandQuery(context)) {
      if (!terms.some((x) => x.term === t.term)) terms.push({ term: t.term, weight: t.weight * 0.5 });
    }
  }

  const N = index.docs.length;
  const k1 = 1.2;
  const b = 0.75;
  const triggers = requestedCategories(query);

  const q = ` ${normalize(query)} `;
  const ctx = context ? ` ${normalize(context)} ` : "";
  const names = (text: string, doc: IndexedDoc) => ({
    title: doc.name.length > 2 && text.includes(` ${doc.name} `),
    alias: doc.aliases.some((a) => text.includes(` ${a} `)),
  });

  let topScore = 0;
  const scored = index.docs.map((doc) => {
    let score = 0;
    for (const { term, weight } of terms) {
      const f = doc.tf.get(term);
      if (!f) continue;
      const n = index.df.get(term) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      score += weight * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.length) / index.avgLength)));
    }
    topScore = Math.max(topScore, score);
    let boost = 0;
    for (const trig of triggers) {
      if (trig.ids ? trig.ids.includes(doc.record.id) : doc.record.category === trig.category) boost += 2.5;
    }
    // Los registros "resumen" de una categoría ganan cuando se pide la categoría en general.
    if (boost && !doc.record.id.includes(":")) boost += 1;
    // La pregunta (o la anterior, en un seguimiento) nombra el registro.
    const inQuery = names(q, doc);
    const inContext = ctx ? names(ctx, doc) : { title: false, alias: false };
    if (inQuery.title) boost += 4;
    else if (inContext.title) boost += 3;
    if (inQuery.alias || inContext.alias) boost += 1.5;
    return { record: doc.record, score: score + boost };
  });

  const results = scored
    .filter((r) => r.score >= minScore)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, k);

  return { results, topScore, categories: [...new Set(triggers.map((t) => t.category))] };
}

/** Arma el bloque de contexto para el modelo, con un presupuesto de caracteres. */
export function formatContext(records: KnowledgeRecord[], maxChars = 7000): string {
  const parts: string[] = [];
  let used = 0;
  for (const r of records) {
    const links = r.links.map((k) => `${k.label}: ${k.href}`).join(" | ");
    const block = `### [${r.id}] ${r.title}\n${r.content}${links ? `\nEnlaces verificados: ${links}` : ""}`;
    if (used + block.length > maxChars) {
      const room = maxChars - used;
      if (room > 400) parts.push(`${block.slice(0, room)}…`);
      break;
    }
    parts.push(block);
    used += block.length;
  }
  return parts.join("\n\n");
}
