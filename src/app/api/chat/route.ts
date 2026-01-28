import {
  streamText,
  createUIMessageStream,
  createUIMessageStreamResponse,
  convertToModelMessages,
} from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { streamToUI } from "@/lib/stream-to-ui";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const result = streamText({
        model: anthropic("claude-sonnet-4-5-20250929", {
          thinking: {
            type: "enabled",
            budgetTokens: 10000,
          },
        }),
        system: `Tu es un assistant juridique spécialisé dans la création d'entreprise en France.
Tu aides les entrepreneurs à choisir entre SASU, SARL, EURL et auto-entreprise.
Réponds toujours en français avec le vouvoiement.`,
        messages: await convertToModelMessages(messages),
      });

      await streamToUI(result, writer);
    },
    onError: (error) =>
      error instanceof Error ? error.message : String(error),
  });

  return createUIMessageStreamResponse({ stream });
}
