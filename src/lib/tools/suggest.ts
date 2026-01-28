import { tool } from "ai";
import { z } from "zod";

export const suggestTool = tool({
  description: `Propose des suggestions cliquables à l'utilisateur.
Utilise cet outil à la FIN de chaque réponse pour proposer 2-4 options de continuation.
Les suggestions doivent être des phrases courtes et actionnables.`,
  inputSchema: z.object({
    suggestions: z
      .array(z.string())
      .min(2)
      .max(4)
      .describe("Liste de 2-4 suggestions courtes"),
  }),
  execute: async ({ suggestions }) => {
    // Tool returns the suggestions as-is for frontend rendering
    return { suggestions };
  },
});
