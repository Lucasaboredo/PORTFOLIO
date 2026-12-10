import "server-only";

import Groq from "groq-sdk";
import type { ChatConfig } from "./config";
import type { ChatTurn } from "./shared";

/**
 * Cliente de Groq (solo servidor). El modelo no recibe herramientas:
 * no puede ejecutar comandos, navegar ni consultar bases de datos.
 */

let client: { key: string; groq: Groq } | undefined;

function getClient(config: ChatConfig) {
  if (!config.groqApiKey) throw new Error("GROQ_API_KEY is not set");
  if (client?.key !== config.groqApiKey) {
    client = {
      key: config.groqApiKey,
      groq: new Groq({ apiKey: config.groqApiKey, maxRetries: 1, timeout: config.timeoutMs }),
    };
  }
  return client.groq;
}

export interface ModelChunk {
  text: string;
  usage?: { prompt: number; completion: number };
}

/**
 * Abre el stream de la respuesta. Lanza antes de devolver si Groq rechaza la
 * solicitud (401, 429, 5xx…), para poder responder con el código HTTP correcto.
 */
export async function streamCompletion(params: {
  config: ChatConfig;
  system: string;
  history: ChatTurn[];
  question: string;
  signal: AbortSignal;
}): Promise<AsyncIterable<ModelChunk>> {
  const { config, system, history, question, signal } = params;
  const groq = getClient(config);
  const isGptOss = config.model.startsWith("openai/gpt-oss");

  const stream = await groq.chat.completions.create(
    {
      model: config.model,
      stream: true,
      temperature: 0.3,
      max_completion_tokens: config.maxOutputTokens,
      messages: [
        { role: "system", content: system },
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: question },
      ],
      ...(isGptOss ? { reasoning_effort: "low" as const, include_reasoning: false } : {}),
    },
    { signal },
  );

  return (async function* () {
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content ?? "";
      const usage = chunk.x_groq?.usage;
      yield {
        text,
        usage: usage ? { prompt: usage.prompt_tokens ?? 0, completion: usage.completion_tokens ?? 0 } : undefined,
      };
    }
  })();
}

export { Groq };
