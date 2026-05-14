import { Exa } from "exa-js";
import "./env.js";
import { CandidateDraftSchema, type CandidateDraft } from "./schemas.js";

function compactStrings(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export async function searchCandidateDrafts(
  query: string,
  reason: string,
  numResults: number,
): Promise<CandidateDraft[]> {
  const apiKey = process.env.EXA_API_KEY;
  if (!apiKey) {
    throw new Error("EXA_API_KEY is required for live mode. Use snapshot mode without keys.");
  }

  const exa = new Exa(apiKey);
  const response = await exa.search(query, {
    type: "auto",
    numResults: Math.max(numResults * 5, 10),
    contents: { highlights: true },
  });

  return response.results
    .map((result) => ({
      title: result.title || "Untitled result",
      url: result.url,
      highlights: compactStrings(result.highlights),
      sourceQuery: query,
      sourceReason: reason,
    }))
    .filter((result) => result.highlights.length > 0)
    .slice(0, numResults)
    .map((result) => CandidateDraftSchema.parse(result));
}
