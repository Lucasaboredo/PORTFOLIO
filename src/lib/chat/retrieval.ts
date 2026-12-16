import type { KnowledgeCategory, KnowledgeRecord } from "./knowledge";
import { profileTopics } from "@/data/chat/topics";
import type { ChatTurn } from "./shared";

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

const shorthand: Record<string, string> = {
  q: "que", ke: "que", k: "que", exp: "experiencia", xp: "experiencia",
  labura: "trabaja", laburo: "trabajo", bd: "bases de datos", bbdd: "bases de datos", contacta: "contactar",
  js: "javascript", ts: "typescript", lucas: "luca", luka: "luca", lukas: "luca", luquita: "luca",
  save: "sabe", aser: "hacer", acer: "hacer",
};

// Correct only unique, one-edit matches in the profile vocabulary. Short tokens
// (AI, SQL, etc.) are never guessed. Includes adjacent transpositions.
const vocabulary = new Set([
  ...profileTopics.flatMap((t) => t.phrases.flatMap((p) => p.split(" "))),
  ..."experiencia experiencias experience estudio estudios proyecto proyectos project projects tecnologia tecnologias technology technologies habilidad habilidades certificacion certificaciones certification certifications saboredo postgresql python typescript".split(" "),
].filter((word) => word.length >= 5));
const variants = new Map<string, string | null>();
function addVariant(form: string, word: string) {
  variants.set(form, variants.has(form) && variants.get(form) !== word ? null : word);
}
for (const word of vocabulary) {
  for (let i = 0; i < word.length; i++) {
    addVariant(word.slice(0, i) + word.slice(i + 1), word);
    addVariant(word.slice(0, i) + "*" + word.slice(i + 1), word);
    if (i + 1 < word.length) addVariant(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2), word);
  }
}

function correctWord(word: string) {
  if (Object.hasOwn(shorthand, word)) return shorthand[word];
  if (word.length < 5 || vocabulary.has(word)) return word;
  const candidates = new Set<string>();
  const direct = variants.get(word);
  if (direct) candidates.add(direct);
  for (let i = 0; i < word.length; i++) {
    const left = word.slice(0, i), right = word.slice(i + 1);
    if (vocabulary.has(left + right)) candidates.add(left + right);
    const replaced = variants.get(left + "*" + right);
    if (replaced) candidates.add(replaced);
  }
  return candidates.size === 1 ? [...candidates][0] : word;
}

export const normalizeQuery = (text: string) => normalize(text).split(" ").map(correctWord).join(" ");

export function topicEvidence(query: string) {
  if (/^(que hizo|what did he do)( luca)?$/.test(query)) return ["projects", "professional", "recognitions"];
  const padded = ` ${query} `;
  return profileTopics.filter((t) => t.phrases.some((p) => padded.includes(` ${p} `))).flatMap((t) => t.evidence);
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
  universidad: ["licenciatura", "carrera", "formacion"],
  university: ["degree", "education"],
  estudia: ["licenciatura", "formacion", "carrera"],
  estudio: ["licenciatura", "formacion", "carrera"],
  study: ["degree", "education"],
  carrera: ["licenciatura", "formacion", "degree"],
  formacion: ["educacion", "licenciatura", "education"],
  education: ["formacion", "degree"],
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
    for (const syn of Object.hasOwn(SYNONYMS, t) ? SYNONYMS[t] : []) {
      const s = stem(syn);
      if (!out.has(s)) out.set(s, 0.45);
    }
  }
  return [...out].map(([term, weight]) => ({ term, weight }));
}

export function requestedCategories(query: string) {
  // "Proyectos en curso" no pide cursos ni certificaciones.
  const tokens = new Set(tokenize(query.replace(/\ben curso\b/g, "")));
  return CATEGORY_TRIGGERS.filter((c) => c.terms.some((t) => tokens.has(stem(t))));
}

const PRESENT = /\b(actual(es)?|actualmente|actualidad|ahora|hoy|estos dias|en este momento|ultimamente|activ[oa]s?|en marcha|en curso|en desarrollo|sigue trabajando|current(ly)?|now|today|these days|at the moment|active|ongoing|still working|in development)\b/;

/**
 * Devuelve los registros más relevantes para la pregunta.
 * `context` (p. ej. la pregunta anterior) suma términos con menos peso para los seguimientos.
 */
export function retrieve(
  query: string,
  records: KnowledgeRecord[],
  opts: { k?: number; context?: string; minScore?: number; topic?: string; focusId?: string; targetIds?: string[] } = {},
): RetrievalResult {
  const { k = 5, minScore = 0.6 } = opts;
  const named = namedRecords(query, records);
  const focus = named.length ? undefined : records.find(({ id }) => id === opts.focusId);
  const context = named.length ? undefined : focus?.title ?? opts.context;
  query = normalizeQuery(query);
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
  const topicIds = triggers.some((t) => t.category === "assistant") ? [] : topicEvidence(query);
  const semanticTopic = records.find((record) => record.id === opts.topic);
  const focusIds = focus ? [focus] : context ? namedRecords(context, records) : [];
  const subjects = [...named, ...focusIds];
  const categories = new Set(triggers.map((t) => t.category));
  // "Ahora, ¿qué estudia?" y "experiencia en desarrollo de software" conservan su tema.
  const current = semanticTopic?.id === "current-work" || topicIds.includes("current-work") || (PRESENT.test(query) && (
    subjects.length > 0 || categories.has("project") ||
    /\b(actividad|hace|haciendo|trabaja|trabajando|dedica|activity|doing|work|working|focus)\b/.test(query)
  ));
  const focusedProjects = new Set(focusIds.flatMap((r) => r.relatedProjects));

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
    // A named project outranks a general skill. Include its event for team
    // contributions, and its project record for the technical implementation.
    if (doc.record.id.includes(":") && inQuery.title) boost += 12;
    if (focusIds.includes(doc.record) || doc.record.relatedProjects.some((p) => focusedProjects.has(p))) {
      if (["experience", "project", "professional"].includes(doc.record.category) && doc.record.id.includes(":")) boost += 20;
    }
    const evidenceRank = topicIds.indexOf(doc.record.id);
    if (evidenceRank >= 0) boost += 12 / (1 + evidenceRank * 0.15);
    if (semanticTopic === doc.record) boost += 8;
    if (focus === doc.record) boost += 30;
    return { record: doc.record, score: score + boost };
  });

  let results = scored
    .filter((r) => r.score >= minScore)
    .sort((a, b2) => b2.score - a.score);
  const contact = opts.topic === "contact" ? results.find(({ record }) => record === semanticTopic) : undefined;
  const targets = opts.targetIds?.flatMap((id) => scored.filter(({ record }) => record.id === id)) ?? [];
  if (targets.length) {
    const priority = contact ? [...targets, contact] : targets;
    results = [...priority, ...results.filter((item) => !priority.includes(item))];
  } else if (contact && results[0] !== contact) {
    results = [results[0], contact, ...results.slice(1).filter((item) => item !== contact)];
  }

  const overview = scored.find((item) => item.record.id === "projects");
  const projectCatalogue = /\b(proyectos?|projects?|portfolio|portafolio)\b/.test(query) && !topicIds.length;
  if (overview && !subjects.length && !targets.length && !categories.has("professional") && (semanticTopic === overview.record || projectCatalogue)) {
    const complementary = results.filter(({ record }) => record.category !== "project" && categories.has(record.category));
    results = [overview, ...complementary];
  }

  // Una búsqueda general sobre el presente no debe arrastrar proyectos por
  // coincidencias con "trabajo" o "proyectos". Conservá las comparaciones explícitas.
  const activity = scored.find((r) => r.record.id === "current-work");
  if (activity && current && !categories.has("assistant")) {
    const complementary = results.filter(({ record }) => {
      if (subjects.includes(record)) return true;
      if (record.category === "project" || record.category === "profile") return false;
      return categories.has(record.category);
    });
    results = [activity, ...complementary];
    categories.add("profile");
  } else if (activity && subjects.some((r) => r.relatedProjects.some((id) => activity.record.relatedProjects.includes(id)))) {
    // Las preguntas sobre el proyecto y su origen también necesitan su estado confirmado.
    results = results.filter((r) => r !== activity);
    results.splice(2, 0, activity);
  }

  return { results: results.slice(0, k), topScore, categories: [...categories] };
}

// Use only published entity names from assistant turns as search anchors.
// An answer may introduce a project the visitor never named themselves.
function entityMatches(text: string, records: KnowledgeRecord[]) {
  const padded = ` ${normalize(text)} `;
  return records.flatMap((record) => {
    if (!record.id.includes(":") || !["project", "experience", "professional", "certification"].includes(record.category)) return [];
    const slug = record.id.split(":")[1];
    const aliases = [record.title, slug];
    if (record.category === "experience") aliases.push(...record.keywords.slice(0, 3), slug.replace(/-\d{4}$/, ""));
    const matches = aliases.filter((alias) => padded.includes(` ${normalize(alias)} `));
    return matches.length ? [{ record, matches }] : [];
  });
}

export function namedRecords(text: string, records: KnowledgeRecord[]) {
  const padded = ` ${normalize(text)} `;
  return entityMatches(text, records)
    .map(({ record, matches }) => ({ record, position: Math.min(...matches.map((match) => padded.indexOf(` ${normalize(match)} `))) }))
    .sort((a, b) => a.position - b.position || Number(b.record.category === "project") - Number(a.record.category === "project"))
    .map(({ record }) => record);
}

export function portfolioReferences(text: string, records: KnowledgeRecord[]) {
  return [...new Set(entityMatches(text, records).flatMap(({ matches }) => matches))].sort((a, b) => b.length - a.length);
}

export function historyForAnswer(history: ChatTurn[], records: KnowledgeRecord[], verified: ReadonlySet<ChatTurn> = new Set()) {
  return history.flatMap((turn) => {
    if (turn.role === "user" || verified.has(turn)) return [{ role: turn.role, content: turn.content }];
    const referenced = namedRecords(turn.content, records).map(({ title }) => title);
    return referenced.length ? [{ role: "assistant" as const, content: referenced.join(", ") }] : [];
  });
}

export function conversationContext(history: ChatTurn[], records: KnowledgeRecord[]) {
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    const named = namedRecords(turn.content, records);
    if (named.length) return named.map((r) => r.title).join(" ");
    if (turn.role === "user" && !isContextQuestion(turn.content)) return normalizeQuery(turn.content);
  }
  return "";
}

export function isContextQuestion(text: string) {
  const q = normalize(text);
  return /^(y |and )?(ahora|hoy|ahora que|now|sigue (activ[oa]|en desarrollo|trabajando en (eso|el))|is it still (active|in development))$/.test(q)
    || /^(and )?(is|was|does|did|has|had|have|can|could|were|are) (it|that|they|those)\b/.test(q)
    || /^(y |and )?(que hizo (el|ella|ahi|alli)|what did he do( there)?|que aprendio( ahi|alli)?|what did he learn( there)?|en cual participo|which one did he join)$/.test(q)
    || /\b(responsabil\w*|responsib\w*|su participacion|su rol|his role|su aporte|his contribution|part did he|equipo|the team|usaron|utilizo|utilizaron|uso|did (he|they|it) use|built with|se hizo|esa experiencia|ese proyecto|that project|that one|about it|about them)\b/.test(q)
    || /^(y |and |what about |how about )?(cuando fue|when was (it|that)|con quien( trabajo| colaboro| participo)?|who did he (work with|collaborate with)|con que( tecnologias)?|how so|como asi|por que|why|algo mas|tell me more( about that)?|more details|mas detalles|un ejemplo|an example|any examples|what else|eso|que mas|cual|cuales|which ones?|(el |the |his )?(tech )?stack|(las )?tecnologias|technologies|el equipo)$/.test(q);
}

/** Arma el bloque de contexto para el modelo, con un presupuesto de caracteres. */
export function formatContext(records: KnowledgeRecord[], maxChars = 7000): string {
  const parts: string[] = [];
  let remaining = maxChars;
  const reserve = Math.min(650, Math.floor(maxChars / (2 * records.length)));
  for (const [i, r] of records.entries()) {
    // Leave room for complementary evidence and never split a fact or URL.
    const budget = remaining - reserve * (records.length - i - 1);
    const header = `### [${r.id}] ${r.title}`;
    const links = r.links.map((k) => `${k.label}: ${k.href}`);
    const linkPrefix = "\nEnlaces verificados: ";
    const firstLink = links[0] ? linkPrefix + links[0] : "";
    let block = header;
    const facts = r.content.split("\n");
    if (header.length + r.content.length + firstLink.length >= budget) {
      const isRole = (s: string) => /^(Participación de Luca|Luca's role)/.test(s);
      facts.sort((a, b) => Number(isRole(b)) - Number(isRole(a)));
    }
    for (const fact of facts) {
      if (block.length + fact.length + 1 + firstLink.length <= budget) block += `\n${fact}`;
    }
    if (block === header) continue;
    for (const [index, link] of links.entries()) {
      const line = (index ? " | " : linkPrefix) + link;
      if (block.length + line.length <= budget) block += line;
    }
    parts.push(block);
    remaining -= block.length + 2;
  }
  return parts.join("\n\n");
}
