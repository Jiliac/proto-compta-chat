import {
  streamText,
  createUIMessageStream,
  createUIMessageStreamResponse,
  convertToModelMessages,
  stepCountIs,
} from "ai";
import { anthropic, AnthropicProviderOptions } from "@ai-sdk/anthropic";
import { tavilySearch } from "@tavily/ai-sdk";
import { streamToUI } from "@/lib/stream-to-ui";

const FRENCH_LEGAL_DOMAINS = [
  "service-public.fr",
  "legifrance.gouv.fr",
  "entreprendre.service-public.fr",
  "bpifrance-creation.fr",
  "bofip.impots.gouv.fr",
  "economie.gouv.fr",
  "urssaf.fr",
  "infogreffe.fr",
];

export async function POST(req: Request) {
  const { messages } = await req.json();

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const result = streamText({
        model: anthropic("claude-sonnet-4-5"),
        system: `Tu es un assistant juridique spécialisé dans la création d'entreprise en France.
Tu aides les entrepreneurs à choisir entre SASU, SARL, EURL et auto-entreprise.
Réponds toujours en français avec le vouvoiement.

Tu disposes d'un outil de recherche web (tavilySearch) pour trouver des informations à jour.
Utilise-le quand tu as besoin de:
- Vérifier des seuils, taux ou montants actuels
- Trouver des informations officielles récentes
- Confirmer des obligations légales ou fiscales

Cite toujours tes sources quand tu utilises des informations de la recherche.`,
        messages: await convertToModelMessages(messages),
        tools: {
          tavilySearch: tavilySearch({
            searchDepth: "advanced",
            includeDomains: FRENCH_LEGAL_DOMAINS,
            maxResults: 5,
            includeAnswer: true,
          }),
        },
        stopWhen: stepCountIs(30), // Enable multi-step tool calling
        providerOptions: {
          anthropic: {
            thinking: { type: "enabled", budgetTokens: 12000 },
          } satisfies AnthropicProviderOptions,
        },
      });

      await streamToUI(result, writer);
    },
    onError: (error) =>
      error instanceof Error ? error.message : String(error),
  });

  return createUIMessageStreamResponse({ stream });
}
