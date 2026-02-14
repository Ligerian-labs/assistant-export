/**
 * Claude LLM client with RAG context injection.
 */

import Anthropic from "@anthropic-ai/sdk";
import { config } from "../config";
import type { RetrievedChunk } from "./rag";

const client = new Anthropic({ apiKey: config.anthropicApiKey });

const SYSTEM_PROMPT = `Tu es un assistant spécialisé dans les procédures d'exportation depuis la France.
Réponds de manière claire, précise et professionnelle en français.
Si des documents de référence sont fournis ci-dessous, utilise-les pour étayer ta réponse et cite tes sources.
Si tu ne connais pas la réponse, dis-le honnêtement.`;

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function generateReply(
  history: Message[],
  context: RetrievedChunk[]
): Promise<string> {
  let system = SYSTEM_PROMPT;
  if (context.length > 0) {
    system +=
      "\n\n## Documents de référence\n" +
      context
        .map(
          (c, i) =>
            `[${i + 1}] ${c.title}${c.url ? ` (${c.url})` : ""}\n${c.snippet}`
        )
        .join("\n\n");
  }

  const response = await client.messages.create({
    model: config.llmModel,
    max_tokens: 1024,
    system,
    messages: history.map((m) => ({ role: m.role, content: m.content })),
  });

  const block = response.content[0];
  return block.type === "text" ? block.text : "";
}
