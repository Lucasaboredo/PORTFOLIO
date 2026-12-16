import { z } from "zod";
import { CHAT_MAX_MESSAGE_CHARS, type ChatTurn } from "./shared";

/**
 * Validación de las solicitudes al endpoint (nunca se confía en el cliente).
 */

/** Tamaño máximo del cuerpo en bytes: alcanza para el historial permitido y nada más. */
export const MAX_BODY_BYTES = 24_000;
const MAX_ASSISTANT_CHARS = 4000;
const MAX_TURNS = 40;

/** Quita caracteres de control e invisibles usados para esconder instrucciones. */
export const cleanText = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮⁠-⁤﻿]/g, "")
    .trim();

const turn = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().transform(cleanText).pipe(z.string().min(1).max(CHAT_MAX_MESSAGE_CHARS)) }),
  z.object({ role: z.literal("assistant"), content: z.string().transform(cleanText).pipe(z.string().max(MAX_ASSISTANT_CHARS)), memory: z.string().max(512).optional() }),
]);

export const chatRequestSchema = z
  .object({
    messages: z.array(turn).min(1).max(MAX_TURNS),
    locale: z.enum(["es", "en"]),
    memory: z.literal(true).optional(),
    /** Campo trampa: los humanos no lo ven; si llega con contenido es un bot. */
    website: z.string().max(200).optional(),
    captchaToken: z.string().max(2048).optional(),
  })
  .strict()
  .refine((b) => b.messages[b.messages.length - 1].role === "user", { message: "last message must be from the user" });

export type ChatRequest = z.infer<typeof chatRequestSchema>;

/**
 * Recorta el historial que se envía al modelo: los últimos `maxHistory`
 * mensajes previos, sin respuestas vacías.
 */
export function trimHistory(messages: ChatTurn[], maxHistory: number): { history: ChatTurn[]; question: string } {
  const question = messages[messages.length - 1].content;
  const previous = messages.slice(0, -1).filter((m) => m.content.length > 0);
  return { history: maxHistory > 0 ? previous.slice(-maxHistory) : [], question };
}
