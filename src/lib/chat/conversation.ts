import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { KnowledgeRecord } from "./knowledge";
import { conversationContext, historyForAnswer, namedRecords, normalize } from "./retrieval";
import { CANNED, safeConversationHistory } from "./scope-guard";
import { CHAT_ASSISTANT_MEMORY_CHARS, type ChatTurn } from "./shared";
import { cleanText } from "./validation";

const receiptSchema = z.strictObject({
  expires: z.number().int(),
  focusId: z.string().max(100).optional(),
  topic: z.string().max(100).optional(),
  offer: z.literal("projects").optional(),
});

type TurnState = Omit<z.infer<typeof receiptSchema>, "expires">;
interface ConversationIdentity { key: string; sid: string; nowMs: number }

function signature(identity: ConversationIdentity, payload: string, question: string, answer: string) {
  return createHmac("sha256", identity.key).update(JSON.stringify([
    "ask-luca:conversation:v1", identity.sid, payload, cleanText(question), cleanText(answer.slice(0, CHAT_ASSISTANT_MEMORY_CHARS)),
  ])).digest();
}

export function issueMemory(identity: ConversationIdentity, question: string, answer: string, state: TurnState) {
  const payload = Buffer.from(JSON.stringify({ ...state, expires: identity.nowMs + 12 * 60 * 60 * 1000 })).toString("base64url");
  return `${payload}.${signature(identity, payload, question, answer).toString("base64url")}`;
}

function verifyMemory(identity: ConversationIdentity, question: string, turn: ChatTurn) {
  if (!turn.memory || !/^[\w-]+\.[\w-]{43}$/.test(turn.memory)) return;
  const [payload, mac] = turn.memory.split(".");
  const supplied = Buffer.from(mac, "base64url");
  const expected = signature(identity, payload, question, turn.content);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return;
  try {
    const parsed = receiptSchema.safeParse(JSON.parse(Buffer.from(payload, "base64url").toString()));
    if (parsed.success && parsed.data.expires > identity.nowMs) return parsed.data;
  } catch {
    return;
  }
}

export function readConversation(previous: ChatTurn[], records: KnowledgeRecord[], identity: ConversationIdentity) {
  const history = safeConversationHistory(previous);
  const verified = new Map<ChatTurn, TurnState>();
  for (const [i, turn] of previous.entries()) {
    const user = previous[i - 1];
    if (turn.role !== "assistant" || user?.role !== "user") continue;
    const state = verifyMemory(identity, user.content, turn);
    if (state) verified.set(turn, state);
  }
  const last = previous.at(-1);
  const lastAssistant = last?.role === "assistant" ? last : undefined;
  const state = lastAssistant && verified.get(lastAssistant);
  const legacyOffer = lastAssistant && Object.values(CANNED.out_of_scope).includes(lastAssistant.content);
  const priorTopic = history.at(-1)?.role === "assistant" ? conversationContext(history, records) : "";
  const transcript = historyForAnswer(history, records, new Set(verified.keys()));
  const mentioned = lastAssistant && history.includes(lastAssistant) ? namedRecords(lastAssistant.content, records) : [];
  const projects = mentioned.filter(({ category }) => category === "project" || category === "professional");
  return {
    history, transcript, priorTopic, mentioned,
    ordinalCandidates: projects.length ? projects : mentioned,
    offer: state?.offer ?? (legacyOffer ? "projects" as const : undefined),
    focus: records.find(({ id }) => id === state?.focusId),
    topic: records.find(({ id }) => id === state?.topic),
    verifiedAssistantTurns: history.filter((turn) => verified.has(turn)).length,
    hasReply: !!lastAssistant,
  };
}

type Conversation = ReturnType<typeof readConversation>;

const AFFIRM = /^(si|si por favor|dale|claro|por supuesto|de una|mostrame|yes|yep|sure|please|yes please|go ahead)$/;
const DECLINE = /^(no|no gracias|paso|mejor no|no thanks|no thank you|not now)$/;
const CONTINUE = /^(?:(?:y|dale|si|bueno|and|sure|yes) )?(?:contame|cuentame|decime|tell me|give me) (?:un poco |something )?(?:mas|more)(?: (?:de|del|sobre|about|on) (?:eso|el|ese proyecto|esa experiencia|that|it|the project|the experience|el primero|primero|el segundo|segundo|el tercero|tercero|the first|the second|the third))?$/;
const ORDINALS = [/(?:^| )(?:(?:el|del|la|the) )?(?:primer[oa]?|first)(?: |$)/, /(?:^| )(?:segund[oa]|second)(?: |$)/, /(?:^| )(?:tercer[oa]?|third)(?: |$)/];
const TIME_SHIFT = /^(?:(?:y|and|what about) )?(?:ahora|actualmente|en la actualidad|hoy|now|currently)$/;
const ABOUT_REFERENCE = /^(?:y |and )?(?:que (?:hizo|aprendio|aporto) (?:ahi|alli)|que aprendio|what did he learn(?: there)?|con quien (?:trabajo|colaboro|participo)|en cual participo|tiene algun repo(?:sitorio)?|hay (?:algun )?repo(?:sitorio)?|sigue trabajando en (?:eso|el)|is he still working on (?:it|that)|has he got a repo(?:sitory)?|does it have a repo(?:sitory)?)$/;

export function asksForTechnologyInventory(question: string) {
  return /^(?:y |and )?(?:(?:que|cuales son las|con que) (?:tecnologias|herramientas|lenguajes|stack)(?: (?:uso|usaron|utilizo|utilizaron|empleo|usa|utiliza|usaba|trabajo))?|(?:what|which) (?:technologies|tools|languages|tech stack|stack)(?: did (?:he|they|it) use| does (?:he|it) use)?)(?: en (?:eso|ese proyecto)| for (?:it|that project))?$/.test(normalize(question));
}

export function resolveDialogue(question: string, conversation: Conversation) {
  if (!conversation.hasReply) return;
  const { offer, topic, focus, ordinalCandidates, priorTopic } = conversation;
  const words = normalize(question);
  if (DECLINE.test(words)) return { act: "decline" as const };
  if (offer && AFFIRM.test(words)) return { act: "accept" as const, topic: offer };
  if (!topic && !focus && !ordinalCandidates.length && !priorTopic) return;

  const ordinal = ORDINALS.findIndex((pattern) => pattern.test(words));
  if (ordinal >= 0 && (CONTINUE.test(words) || /^(y |and )?(el |la |the )?(primero|primera|segundo|segunda|tercero|tercera|first|second|third)$/.test(words))) {
    const selected = ordinalCandidates[ordinal];
    if (selected) return { act: "continue" as const, focus: selected };
  }
  if (TIME_SHIFT.test(words)) return { act: "continue" as const, topic: "current-work", focus };
  if (/\b(repo(?:sitorio|sitory)?|github)\b/.test(words) && ABOUT_REFERENCE.test(words)) {
    const targets = focus ? [focus.id] : ordinalCandidates.slice(0, 3).map(({ id }) => id);
    return { act: "continue" as const, topic: "contact", focus, targets };
  }
  if (AFFIRM.test(words) || CONTINUE.test(words) || ABOUT_REFERENCE.test(words)) {
    return { act: "continue" as const, topic: topic?.id, focus };
  }
}
