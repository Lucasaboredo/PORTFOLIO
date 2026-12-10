import { handleChat } from "@/lib/chat/handler";

/**
 * Ask Luca — endpoint del asistente.
 * Toda la lógica (validación, límites, guardia temática, Groq y saneo)
 * vive en src/lib/chat/handler.ts para poder probarla sin el servidor.
 */
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  return handleChat(req);
}
