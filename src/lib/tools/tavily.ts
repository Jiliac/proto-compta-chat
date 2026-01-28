export const FRENCH_LEGAL_DOMAINS = [
  "service-public.fr",
  "legifrance.gouv.fr",
  "entreprendre.service-public.fr",
  "bpifrance-creation.fr",
  "bofip.impots.gouv.fr",
  "economie.gouv.fr",
  "urssaf.fr",
  "infogreffe.fr",
];

export interface TavilySource {
  id: string;
  url: string;
  title?: string;
}

export interface TavilyResult {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
}

export interface TavilyOutput {
  results?: TavilyResult[];
  answer?: string;
  sources?: TavilySource[];
}

export function isTavilyOutput(value: unknown): value is TavilyOutput {
  return (
    typeof value === "object" &&
    value !== null &&
    "results" in value &&
    Array.isArray((value as TavilyOutput).results)
  );
}

/**
 * Extract sources from Tavily output for UI rendering
 */
export function extractSourcesFromTavily(
  output: TavilyOutput,
  toolCallId: string,
): TavilySource[] {
  const sources: TavilySource[] = [];
  for (const result of output.results ?? []) {
    if (result.url) {
      sources.push({
        id: `tavily-${toolCallId}-${result.url}`,
        url: result.url,
        title: result.title,
      });
    }
  }
  return sources;
}
