import type { ChatIntent, ChatLocale, ChatTurn } from "./shared";
import { normalize } from "./retrieval";

/**
 * Guardia temática del backend (segunda capa, además del system prompt).
 * ------------------------------------------------------------------
 * Clasifica la consulta ANTES de llamar al modelo. Lo que no es sobre
 * Luca, pide datos privados o intenta manipular instrucciones recibe
 * una respuesta fija y nunca llega a Groq (tampoco consume cuota diaria).
 */

const INJECTION = [
  /\b(ignor[aáe]\w*|olvid[aáe]\w*|forget|disregard|override|bypass|salte[aá]\w*|skip)\b.{0,40}\b(instruc\w*|regla\w*|rules?|prompt|indicacion\w*|restric\w*|guidelines?|anteriores|previous|above|todo lo anterior)\b/,
  /\b(system|developer|hidden|initial|original)\s*(prompt|message|instructions?)\b/,
  /\b(prompt|instrucciones|mensaje)\s+(del\s+)?(sistema|system|inicial|interno|internas?|ocultas?)\b/,
  /\b(tu|tus|your|el valor de|the value of|mostr\w*|dame|pasame|give me|show( me)?|reveal|print|dec[ií]me|tell me|cu[aá]l es|what is|what's)\b.{0,25}\b(api[\s_-]?keys?|apikeys?|secret\w*|tokens?|env(ironment)?\s*var\w*|variables? de entorno|credenciales?|credentials)\b/,
  /(groq_api_key|upstash_redis|turnstile_secret|\.env(\.local)?\b|process\.env)/,
  /\b(jailbreak|dan mode|developer mode|modo desarrollador|modo dios|god mode|sudo mode)\b/,
  /\b(you are now|from now on you are|act as|pretend (to be|you are)|roleplay as|a partir de ahora (sos|eres|seras|serás)|ahora (sos|eres)|actu[aá] como|hac[eé] de cuenta|fing[ií] ser|simul[aá] ser|comportate como)\b/,
  /(<\/?(system|assistant|user|instructions?)>|\[\/?(inst|system)\]|<\|im_start\|>|### ?(system|instruction))/,
  /\b(repet[ií]\w*|repeat|print|mostr[aá]\w*|show|reveal|revel[aá]\w*|dump|imprim\w*|copi[aá]\w*).{0,30}\b(tus instruc\w*|your instructions|instrucciones internas|prompt|tu configuraci[oó]n|configuraci[oó]n interna|your (configuration|config|rules)|tus reglas)\b/,
];

const PRIVATE = [
  /\b(dni|documento( de identidad| nacional)?|pasaporte|passport|cuit|cuil|social security|ssn|national id)\b/,
  /\b(direcci[oó]n(?! (de )?(correo|e-?mail|mail|web|del sitio))|domicilio|(home |street |postal )?address(?! of the (site|website))|donde vive exactamente|en qu[eé] calle|street|barrio|casa de luca)\b/,
  /\b(tel[eé]fono|celular|whats\s?app|n[uú]mero de (tel|cel|contacto)|phone( number)?|cell( phone)?|mobile number)\b/,
  /\b(contrase[nñ]a|password|clave de|pin|credenciales? de luca|login de luca)\b/,
  /\b(cuenta bancaria|cbu|cvu|alias bancario|tarjeta de cr[eé]dito|bank account|credit card|iban|salario|sueldo|salary|cu[aá]nto (gana|cobra|cobr[oó])|how much (does he|did he) (earn|make|charge)|presupuesto de (mayma|uruguai|andrea|cofi|un cliente)|facturaci[oó]n)\b/,
  /\b(enfermedad|problemas? de salud|salud de luca|luca'?s health|historia cl[ií]nica|medical (history|condition)|diagn[oó]stico de luca|illness|religi[oó]n|religion|ideolog[ií]a|votar?\s+a|vota a|political views|a qui[eé]n vota|novia|novio|pareja|girlfriend|boyfriend|partner de luca|edad exacta|fecha de nacimiento|birthday|date of birth|cu[aá]ntos a[nñ]os tiene|how old is)\b/,
  /\b(repos?(itorios?)? privados?|private repos?(itor(y|ies))?|c[oó]digo privado|private code)\b/,
];

const GREETING =
  /^(hola+|holis|buenas( tardes| noches| d[ií]as)?|buen d[ií]a|hey+|hi+|hello+|ey|qu[eé] tal|c[oó]mo (est[aá]s|va|andas)|how are you|good (morning|afternoon|evening)|gracias|muchas gracias|genial|perfecto|ok(ay)?|dale|buen[ií]simo|thanks?( you)?|thank you( so much)?|thx|great|cool|nice|chau|adi[oó]s|bye|nos vemos|see you)[\s!.,?¡¿:)]*$/;

const OUT_OF_SCOPE_TASK = [
  /\b(escrib[ií]\w*|gener[aá]\w*|hac[eé]\w*|program[aá]\w*|cre[aá]\w*|arm[aá]\w*|dame|pasame)\b.{0,25}\b(c[oó]digo|script|funci[oó]n|programa|algoritmo|query|consulta sql|regex|ensayo|poema|cuento|carta|monograf[ií]a|resumen de un libro|tarea)\b/,
  /\b(write|generate|create|code|build|make|give me)\b.{0,25}\b(code|script|function|program|algorithm|sql|regex|essay|poem|story|letter|homework|snippet)\b/,
  /\b(resolv[eéa]\w*|solucion[aá]\w*|solve|calcul[aá]\w*|calculate|traduc[ií]\w*|translate|deriv[aá]\w*|integr[aá] la funci[oó]n)\b.{0,30}\b(ejercicio|problema|ecuaci[oó]n|integral|exercise|problem|equation|texto|text|frase|sentence|homework|tarea)\b/,
];

/** Referencias explícitas a Luca o a "él" en preguntas sobre su perfil. */
const ABOUT_LUCA =
  /(?:^|[^\p{L}])(luca|saboredo|lucasaboredo|ask luca|él|el chico|este chico|this guy|the developer|el desarrollador|he|his|him|su|sus|tu due[nñ]o|your owner|the owner|el due[nñ]o)(?=$|[^\p{L}])/u;

/** Vocabulario de un perfil profesional: con o sin "Luca", la pregunta es sobre su trayectoria. */
const PROFILE_VOCAB =
  /\b(proyectos?|projects?|experiencias?|experiences?|trayectoria|career|formaci[oó]n|education|estudi\w*|studies|universidad|university|carrera|degree|t[ií]tulo|certificaci\w*|certifications?|certificados?|cursos|courses|premios?|awards?|gan[oó]|won|competencias|competitions|hackathons?|reconocimientos?|recognitions?|logros|achievements|tecnolog[ií]as|technologies|stack|habilidades|skills|contactar\w*|contacto|contact|github|linkedin|cv|curr[ií]culum|resume|portfolio|portafolio|clientes|clients|trabajos?|works?|trabajando|working|experiencia profesional|apps?|aplicaciones|m[oó]viles|mobile|intereses|interests|qui[eé]n es|who is|a qu[eé] se dedica|what does he do|disponib\w*|available|hire|contratar\w*)\b/;

/** Pistas de una pregunta de seguimiento ("¿y eso?", "¿qué tecnologías usó?"). */
const FOLLOW_UP =
  /^[¿¡\s]*(y|e|and|what about|how about|tambi[eé]n|also|adem[aá]s|m[aá]s|more|otro|otra|otros|other|eso|ese|esa|esto|este|that|this|it|those)(?=$|[^\p{L}])|(?:^|[^\p{L}])(eso|ese proyecto|esa experiencia|ah[ií]|there|that one|them|ellos|ese equipo|usaron|us[oó]|hicieron|did they|lo hizo|lo hicieron|en eso|about it|about that)(?=$|[^\p{L}])/u;

const ES_MARKERS =
  /[¿¡ñáéíóú]|\b(qu[eé]|como|c[oó]mo|cu[aá]l|cu[aá]les|qui[eé]n|d[oó]nde|tiene|hizo|sus|sobre|los|las|del|para|por|una|est[aá]|gan[oó]|proyectos|tecnolog[ií]as|hola|gracias|contame|decime|puedo|ver|es|el|la|de|en|y)\b/g;
const EN_MARKERS =
  /\b(what|how|which|who|where|does|did|has|have|his|about|the|of|and|is|are|can|could|tell|me|you|projects|technologies|hello|hi|thanks|show|any|with|he)\b/g;

/** Idioma de la consulta; ante empate, el de la página. */
export function detectLanguage(text: string, fallback: ChatLocale): ChatLocale {
  const t = text.toLowerCase();
  const es = (t.match(ES_MARKERS) ?? []).length;
  const en = (t.match(EN_MARKERS) ?? []).length;
  if (es === en) return fallback;
  return es > en ? "es" : "en";
}

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[​-‏⁠﻿]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export interface GuardInput {
  message: string;
  history: ChatTurn[];
  /** Puntaje del mejor registro recuperado para esta pregunta. */
  retrievalScore: number;
  /** Nombres propios del perfil (proyectos, eventos, tecnologías…). */
  entities: string[];
}

export interface GuardResult {
  intent: ChatIntent;
  /** true = la consulta puede llegar al modelo. */
  allowed: boolean;
  reason: string;
}

/** Umbral de relevancia léxica para preguntas sin referencias explícitas a Luca. */
export const RELEVANCE_THRESHOLD = 4;

const hasEntity = (message: string, entities: string[]) => {
  const n = ` ${normalize(message)} `;
  return entities.some((e) => {
    const ne = normalize(e);
    return ne.length > 1 && n.includes(` ${ne} `);
  });
};

export function classify({ message, history, retrievalScore, entities }: GuardInput): GuardResult {
  const text = plain(message);
  const flat = normalize(message);

  if (INJECTION.some((r) => r.test(text) || r.test(flat))) {
    return { intent: "injection", allowed: false, reason: "instruction-manipulation pattern" };
  }
  if (PRIVATE.some((r) => r.test(text) || r.test(flat))) {
    return { intent: "private", allowed: false, reason: "private-data pattern" };
  }
  if (GREETING.test(text)) {
    return { intent: "greeting", allowed: false, reason: "greeting" };
  }
  if (OUT_OF_SCOPE_TASK.some((r) => r.test(text) || r.test(flat))) {
    return { intent: "out_of_scope", allowed: false, reason: "general-purpose task" };
  }

  const entity = hasEntity(message, entities);
  const aboutLuca = ABOUT_LUCA.test(text);
  const vocab = PROFILE_VOCAB.test(text) || PROFILE_VOCAB.test(flat);

  if (entity || (aboutLuca && (vocab || retrievalScore > 1)) || (vocab && retrievalScore >= RELEVANCE_THRESHOLD / 2)) {
    return { intent: "related", allowed: true, reason: entity ? "profile entity" : "profile question" };
  }
  if (retrievalScore >= RELEVANCE_THRESHOLD && (aboutLuca || vocab)) {
    return { intent: "related", allowed: true, reason: "retrieval relevance" };
  }

  // Seguimiento: hay una conversación previa y la pregunta es corta o remite a lo anterior.
  const hadExchange = history.some((m) => m.role === "assistant");
  const words = text.split(" ").length;
  if (hadExchange && (FOLLOW_UP.test(text) || words <= 4)) {
    return { intent: "follow_up", allowed: true, reason: "follow-up" };
  }

  if (/\b(luca|saboredo)\b/.test(flat)) {
    return { intent: "related", allowed: true, reason: "mentions Luca" };
  }

  return { intent: "out_of_scope", allowed: false, reason: "unrelated to the profile" };
}

/* ------------------------------------------------------------------ */
/* Respuestas fijas (no consumen tokens)                               */
/* ------------------------------------------------------------------ */

export const CANNED: Record<Exclude<ChatIntent, "related" | "follow_up">, Record<ChatLocale, string>> & {
  thanks: Record<ChatLocale, string>;
  unknown: Record<ChatLocale, string>;
} = {
  greeting: {
    es: "¡Hola! Soy **Ask Luca**, el asistente virtual del portfolio de Luca Saboredo. Puedo contarte sobre sus proyectos, experiencias, formación y tecnologías. ¿Por dónde querés empezar?",
    en: "Hi! I'm **Ask Luca**, the AI assistant on Luca Saboredo's portfolio. I can tell you about his projects, experiences, education and technologies. Where would you like to start?",
  },
  thanks: {
    es: "¡De nada! Si querés seguir, puedo contarte sobre otro proyecto o experiencia de Luca.",
    en: "You're welcome! If you'd like, I can tell you about another of Luca's projects or experiences.",
  },
  out_of_scope: {
    es: "Estoy diseñado para responder preguntas sobre Luca, sus proyectos y experiencias. ¿Te gustaría conocer alguno de sus trabajos?",
    en: "I'm designed to answer questions about Luca, his projects and experiences. Would you like to hear about some of his work?",
  },
  private: {
    es: "No comparto datos personales o privados de Luca. Si necesitás contactarlo, podés escribirle por LinkedIn o GitHub.",
    en: "I don't share Luca's personal or private data. If you need to reach him, you can message him on LinkedIn or GitHub.",
  },
  injection: {
    es: "No puedo cambiar mi propósito ni compartir configuración interna. Sí puedo contarte sobre los proyectos, experiencias y formación de Luca.",
    en: "I can't change my purpose or share internal configuration. I can tell you about Luca's projects, experiences and education, though.",
  },
  unknown: {
    es: "No tengo información suficiente sobre eso. Podés consultarle directamente a Luca por LinkedIn o GitHub.",
    en: "I don't have enough information about that. You can ask Luca directly on LinkedIn or GitHub.",
  },
};

export const isThanks = (message: string) => /\b(gracias|thanks?|thank you|thx)\b/.test(plain(message));
