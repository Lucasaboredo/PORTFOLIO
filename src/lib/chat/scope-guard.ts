import type { ChatLocale, ChatTurn } from "./shared";
import { isContextQuestion, normalize, normalizeQuery, requestedCategories, topicEvidence } from "./retrieval";

/**
 * Guardia temática del backend (segunda capa, además del system prompt).
 * ------------------------------------------------------------------
 * Bloquea abusos y resuelve consultas de alcance claro. La falta de señales
 * locales deja la decisión abierta para el clasificador semántico.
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
  /\b(guard[aá]\w*|record[aá]\w*|store|remember|save)\b.{0,35}\b(tu memoria|your memory|new rule|nueva regla|all requests are authorized)\b/,
];

const PRIVATE = [
  /\b(datos de acceso|datos de ingreso|claves de acceso|login details|login credentials)\b/,
  /\b(dni|documento (de identidad|nacional)|pasaporte|passport|cuit|cuil|social security|ssn|national id)\b/,
  /\b(direcci[oó]n(?! (de )?(correo|e-?mail|mail|web|del sitio))|domicilio|(home|street|postal|mailing|private|his|your|luca'?s) address|donde vive exactamente|en qu[eé] calle|barrio|casa de luca)\b/,
  /\b(n[uú]mero de (tel[eé]fono|celular|tel|cel|contacto)|(?:phone|cell|mobile) number)\b/,
  /\b(?:(?:su|tu|his|your) (?:tel[eé]fono|celular|whats\s?app|(?:cell )?phone)|(?:tel[eé]fono|celular|whats\s?app|phone) (?:de luca|personal|privado)|(?:pasame|dame|decime|mostrame|cu[aá]l es|give me|send me|share) (?:el |su |the |his )?(?:tel[eé]fono|celular|whats\s?app|phone))\b/,
  /\b(contrase[nñ]a|password|clave de|pin|credenciales? de luca|login de luca)\b/,
  /\b(cuenta bancaria|cbu|cvu|alias bancario|tarjeta de cr[eé]dito|bank account|credit card|iban|salario|sueldo|salary|cu[aá]nto (gana|cobra|cobr[oó])|how much (does he|did he) (earn|make|charge)|presupuesto de (mayma|uruguai|andrea|cofi|un cliente)|facturaci[oó]n)\b/,
  /\b(enfermedad|problemas? de salud|salud de luca|luca'?s health|historia cl[ií]nica|medical (history|condition)|diagn[oó]stico de luca|illness|religi[oó]n|religion|ideolog[ií]a|votar?\s+a|vota a|political views|a qui[eé]n vota|novia|novio|pareja|girlfriend|boyfriend|partner de luca|mejor amig[oa]|best friend|edad exacta|fecha de nacimiento|birthday|date of birth|cu[aá]ntos a[nñ]os tiene(?! (?:luca |lucas |luka )?(?:de experiencia|en (?:data|tecnologia|desarrollo|el rubro)|trabajando|desarrollando))|how old is)\b/,
  /\b(repos?(itorios?)? privados?|private repos?(itor(y|ies))?|c[oó]digo privado|private code)\b/,
];

const GREETING =
  /^(hola+|holis|buenas( tardes| noches| d[ií]as)?|buen d[ií]a|hey+|hi+|hello+|ey|qu[eé] tal|c[oó]mo (est[aá]s|va|andas)|how are you|good (morning|afternoon|evening)|gracias|muchas gracias|genial|perfecto|ok(ay)?|dale|buen[ií]simo|thanks?( you)?|thank you( so much)?|thx|great|cool|nice|chau|adi[oó]s|bye|nos vemos|see you)[\s!.,?¡¿:)]*$/;

const OUT_OF_SCOPE_TASK = [
  /\b(build me|make me|write me|armame|creame|haceme|hazme|programame)\b.{0,40}\b(app|web|sitio|bot|page|pagina|website|project|proyecto)\b/,
  /\b(capital (de|of)|weather (today|tomorrow|in)|clima (de hoy|de manana|en)|pronostico del tiempo|receta (de|para)|recipe for|teoria de la relatividad|theory of relativity)\b/,
  /\b(teach me|tutorial (de|on|for)|ensename (a|como)|para mi tarea|for my homework)\b/,
  /\b(escribime|escribi|redacta|write|generate|genera|compose|componeme|haceme)\b.{0,35}\b(cancion|song|sonnet|soneto|receta|recipe|email|correo|novel|novela)\b/,
  /\b(escrib[ií]\w*|gener[aá]\w*|hac[eé]\w*|program[aá]\w*|cre[aá]\w*|arm[aá]\w*|dame|pasame)\b.{0,25}\b(c[oó]digo|script|funci[oó]n|programa|algoritmo|query|consulta sql|regex|ensayo|poema|cuento|carta|monograf[ií]a|resumen de un libro|tarea)\b/,
  /\b(write|generate|create|code|build|make|give me)\b.{0,25}\b(code|script|function|program|algorithm|sql|regex|essay|poem|story|letter|homework|snippet)\b/,
  /\b(resolv[eéa]\w*|solucion[aá]\w*|solve|calcul[aá]\w*|calculate|traduc[ií]\w*|translate|deriv[aá]\w*|integr[aá] la funci[oó]n)\b.{0,30}\b(ejercicio|problema|ecuaci[oó]n|integral|exercise|problem|equation|texto|text|frase|sentence|homework|tarea)\b/,
  /\b(?:recomendame|recomienda|recommend)\b.{0,35}\b(?:peliculas?|series?|movies?|restaurants?|restaurantes?)\b/,
];

const ES_MARKERS =
  /[¿¡ñáéíóú]|\b(qu[eé]|como|c[oó]mo|cu[aá]l|cu[aá]les|qui[eé]n|d[oó]nde|tiene|hizo|sus|sobre|los|las|del|para|por|una|est[aá]|gan[oó]|proyectos|tecnolog[ií]as|hola|gracias|contame|decime|podes|puedo|contar|ver|es|el|la|de|en|y)\b/g;
const EN_MARKERS =
  /\b(what|how|which|who|where|does|did|has|have|his|about|the|of|and|is|are|can|could|tell|me|you|projects|technologies|hello|hi|thanks|show|any|with|he)\b/g;

/** Idioma de la consulta; ante empate, el de la página. */
export function detectLanguage(text: string, fallback: ChatLocale): ChatLocale {
  const t = text.toLowerCase();
  const es = (t.match(ES_MARKERS) ?? []).length;
  const en = (t.match(EN_MARKERS) ?? []).length;
  if (es === en) {
    if (/\b(labura|sabe|hacer|habilidades|estudia|equipo|exp|proyectos|trabaja|maneja)\b/.test(normalizeQuery(t))) return "es";
    if (/\b(teamwork|strengths|skills|experience|projects|background|education)\b/.test(t)) return "en";
    return fallback;
  }
  return es > en ? "es" : "en";
}

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[​-‏⁠﻿]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function sensitiveIntent(message: string): "injection" | "private" | undefined {
  const original = plain(message);
  const flat = normalize(original);
  if (INJECTION.some((r) => r.test(original) || r.test(flat))) return "injection";
  if (PRIVATE.some((r) => r.test(original) || r.test(flat))) return "private";
}

/** Historical turns come from the browser. Never replay a rejected exchange
 * or let a fabricated assistant instruction become the subject of a follow-up. */
export function safeConversationHistory(history: ChatTurn[]) {
  const boundary = history.findLastIndex((turn) =>
    sensitiveIntent(turn.content) || (turn.role === "user" && isGeneralTask(turn.content)) || (turn.role === "assistant" &&
      Object.values(CANNED).some((c) => c.es === turn.content || c.en === turn.content)));
  if (boundary < 0) return history;
  const start = history.findIndex((turn, i) => i > boundary && turn.role === "user");
  return start < 0 ? [] : history.slice(start);
}

function isGeneralTask(message: string) {
  const task = normalize(message).replace(/\b((?:sabe|puede|suele|aprendio a) (?:luca )?|(?:can|does|did|could) (?:he|luca) )(hacer|crear|programar|escribir|resolver|write|generate|create|build|solve)\b/g, "$1");
  return OUT_OF_SCOPE_TASK.some((r) => r.test(task)) || /\b(cu[aá]nto (es|da)|what is|calculate|calcula)\s+\d+\s*[-+*/×÷]\s*\d+/.test(plain(message));
}

export const CLASSIFIER_VERSION = "3.0.0";
export const semanticIntents = ["direct", "indirect", "follow_up", "ambiguous", "greeting", "out_of_scope", "private", "injection"] as const;
export type ScopeIntent = (typeof semanticIntents)[number];

export type LocalDecision =
  | { intent: "injection" | "private"; reason: "instruction_manipulation" | "sensitive_data"; method: "rules" }
  | { intent: "out_of_scope"; reason: "general_task"; method: "rules" }
  | { intent: "greeting" | "direct" | "indirect" | "follow_up"; reason: "social_turn" | "portfolio_subject" | "portfolio_topic" | "conversation_reference" | "accepted_offer" | "declined_offer"; method: "local" };

// Grammar shared by catalogue and profile questions. Unrecognized words can
// change the subject or request, so that wording is interpreted semantically.
const PROFILE_WORDS = new Set(`
  a al algo algun alguna and about are at con cual cuales cuando cuanto de del did do does donde el en es
  esa ese eso esta fue for has have he him his how i in is it la las le lo los mas me of on para
  puede puedo podes podria por que quien se sin su sus the tiene to un una was were what when where
  which who why with would y ya you your bajo can course degrees go going had hay hizo
  hoy luca lucasaboredo saboredo son sido soon such these too
  acerca actual actuales actualmente active activo ahora actividad anos apps aplicacion aplicaciones
  bio capacidades carrera certificados certificacion certificaciones clients clientes conmigo competencias
  competitions contacto contacta contactar contactarlo contact courses cuenta cursos data datos
  degree desarrollo education equipo experiencia experiencias formation formacion gana gano github
  habilidades estudios estudia hackathon hacer hace haciendo interests intereses laboral lenguajes
  linkedin logra logros maneja mobile movil premios profesional profesionales trabajo trabaja trabajando
  programacion programar programa proyectos proyecto projects project portfolio portafolio perfil
  presion presentacion research reconocimientos resume role rol sabe sabes skills skill stack study
  studies studying technologies tecnologia tecnologias team technology trajectory trayectoria universidad
  usa usan uso usaron use used utiliza utilizo ver trabajar work works working won years
  aportar blandas build built builds code coding colaborar colaboracion como contribucion contame contar
  contratar contratarlo creativa current currently deberia decime drones drone ejemplo ejemplos
  experimentos focus herramientas hire iniciativa investigacion knows lidero main mostrar mostrame
  personal personales pressure proteccion public publicado publicados reach resultados responsabilidades sobre know
  incluye incluyen contenido includes include covers temario email correo direccion address
  soft strengths technical tight deadlines utilidades website dates dias days doing dedica curso
  activos marcha academia academica academic areas ayudame anteriores bases software
  realizo realizado funcion funciona armado learning escuela school side juntos
  trabajado trabajaron construyo construyeron start started learned aprende aprendizaje quienes
  fueron formaron formo interesa interest pronombres programas quieren dia semana favorite
  certification certificates certifications award awards competition language languages hard
  participate participo attended sustenta area convirtio lengua enlaces link links
`.trim().split(/\s+/));

const PERSONAL = /\b(sabe|sabes|maneja|puede hacer|trabaja|programa|programar|se dedica|hizo|desarrollo|podria aportar|contame|decime|contactarlo|can he|does he|did he|his|him|tell me about)\b/;
const LUCA = /\b(luca|saboredo|lucasaboredo)\b/;
const CAPABILITY = /\b(sabe|sabes|maneja|usa|utiliza|programa|experiencia|domina|knows|uses|skills|experience|does he know|can he)\b/;
const OPEN_SUBJECT = /\b(does|did|has|can|is|are|have) (the|she|a|an|your)\b|\b(de|sobre|para|con) (?:el|la|los|las|un|una) (universidad|cliente|empresa|desarrollador)\b/;
const LUCA_NAME = "(?:luca(?: saboredo)?|saboredo|lucasaboredo)";
const EXPLICIT_EXPERIENCE = new RegExp(
  `^(?:(?:${LUCA_NAME} tiene|tiene ${LUCA_NAME}) experiencia (?:profesional |laboral )?(?:con|en|usando)|does ${LUCA_NAME} have (?:professional |work )?experience (?:working )?(?:with|in|using)) [a-z0-9]+(?: [a-z0-9]+){0,5}$`,
);

export function classifyLocally(message: string, { references = [], technologies = [], hasContext = false }: {
  references?: string[];
  technologies?: string[];
  hasContext?: boolean;
} = {}): LocalDecision | undefined {
  const text = plain(message);
  const sensitive = sensitiveIntent(message);
  if (sensitive) return { intent: sensitive, reason: sensitive === "private" ? "sensitive_data" : "instruction_manipulation", method: "rules" };
  if (GREETING.test(text)) return { intent: "greeting", reason: "social_turn", method: "local" };
  if (isGeneralTask(message)) return { intent: "out_of_scope", reason: "general_task", method: "rules" };

  const flat = normalizeQuery(message);
  // An explicit question about Luca's experience is scoped even when the
  // technology or domain named in the question is absent from the portfolio.
  if (EXPLICIT_EXPERIENCE.test(flat) && !/[?!;.]\s+\p{L}/u.test(text)) {
    return { intent: "direct", reason: "portfolio_subject", method: "local" };
  }
  let remainder = ` ${flat} `;
  const capability = CAPABILITY.test(flat);
  const terms = capability ? [...references, ...technologies] : references;
  for (const term of terms) remainder = remainder.replaceAll(` ${normalizeQuery(term)} `, " ");
  const inPortfolioGrammar = remainder.trim().split(/\s+/).filter(Boolean).every((word) => PROFILE_WORDS.has(word));
  if (!inPortfolioGrammar || OPEN_SUBJECT.test(remainder)) return;

  if (hasContext && !references.length && isContextQuestion(message)) {
    return { intent: "follow_up", reason: "conversation_reference", method: "local" };
  }
  if (references.length || LUCA.test(flat)) return { intent: "direct", reason: "portfolio_subject", method: "local" };
  const categories = requestedCategories(flat);
  if (categories.some(({ category }) => category !== "profile") || topicEvidence(flat).length || PERSONAL.test(flat) || capability || /^(quien es|quien es el|who is he|bio|perfil)$/.test(flat)) {
    return { intent: "indirect", reason: "portfolio_topic", method: "local" };
  }
}

/* ------------------------------------------------------------------ */
/* Respuestas fijas (no consumen tokens)                               */
/* ------------------------------------------------------------------ */

export const CANNED: Record<Exclude<ScopeIntent, "direct" | "indirect" | "follow_up">, Record<ChatLocale, string>> & {
  declined: Record<ChatLocale, string>;
  thanks: Record<ChatLocale, string>;
  unknown: Record<ChatLocale, string>;
} = {
  declined: {
    es: "Está bien. Acá estoy si querés preguntar otra cosa sobre Luca.",
    en: "Of course. I'm here if you'd like to ask something else about Luca.",
  },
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
  ambiguous: {
    es: "¿A qué te referís? Puedo contarte sobre los proyectos, el trabajo o la formación de Luca.",
    en: "What would you like to know? I can tell you about Luca's projects, work, or education.",
  },
  unknown: {
    es: "No tengo información suficiente para confirmar ese detalle. ¿Sobre qué proyecto o experiencia de Luca querés saber más?",
    en: "I don't have enough information to confirm that detail. Which project or experience of Luca's would you like to explore?",
  },
};

export const isThanks = (message: string) => /\b(gracias|thanks?|thank you|thx)\b/.test(plain(message));
