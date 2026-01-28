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
import { loadSkillTool } from "@/lib/tools/load-skill";
import { suggestTool } from "@/lib/tools/suggest";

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
  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (!body.messages || !Array.isArray(body.messages)) {
    return new Response("Invalid request body: messages array required", {
      status: 400,
    });
  }

  const { messages } = body;

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const result = streamText({
        model: anthropic("claude-sonnet-4-5"),
        system: `Tu es un assistant juridique spécialisé dans la création d'entreprise en France.

Tu disposes d'un outil loadSkill pour charger des instructions détaillées.
**Charge le skill "company-creation" dès qu'un utilisateur pose une question sur le choix de forme juridique.**

Tu disposes aussi d'un outil de recherche web (tavilySearch) pour vérifier des informations.
Utilise-le quand tu as besoin de:
- Vérifier des seuils, taux ou montants actuels
- Trouver des informations officielles récentes
- Confirmer des obligations légales ou fiscales

Cite toujours tes sources quand tu utilises des informations de la recherche.
Réponds toujours en français avec le vouvoiement.`,
        messages: await convertToModelMessages(messages),
        tools: {
          tavilySearch: tavilySearch({
            searchDepth: "advanced",
            includeDomains: FRENCH_LEGAL_DOMAINS,
            maxResults: 5,
            includeAnswer: true,
          }),
          loadSkill: loadSkillTool,
          suggest: suggestTool,
        },
        stopWhen: stepCountIs(10), // Enable multi-step tool calling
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
