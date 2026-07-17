import { openai } from "@ai-sdk/openai";
import dotenv from "dotenv";
import { Exa } from "exa-js";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { z } from "zod";

const sourceDir = path.dirname(fileURLToPath(import.meta.url));
const checkpointRoot = path.resolve(sourceDir, "..");
const workshopRoot = path.resolve(checkpointRoot, "../..");

dotenv.config({ path: path.join(workshopRoot, ".env"), quiet: true, override: true });
dotenv.config({ path: path.join(checkpointRoot, ".env"), quiet: true, override: true });
dotenv.config({ quiet: true });

export const defaultQuery =
  "regarding ai models, what are all the frontier models are relevant now in 2026? do not hallucinate.";

export const CitationSchema = z.object({
  url: z.string().url(),
  title: z.string().nullable(),
  quote: z.string().nullable(),
});

export const CitationToolSchema = z.object({
  url: z.string().min(1).max(1000).describe("Absolute URL."),
  title: z.string().nullable(),
  quote: z.string().nullable(),
});

export const ResearchItemSchema = z.object({
  name: z.string().min(1).max(120),
  url: z.string().url(),
  summary: z.string().min(1).max(500),
  citations: z.array(CitationSchema).min(1).max(4),
});

export const ResearchItemToolSchema = z.object({
  name: z.string().min(1).max(120),
  url: z.string().min(1).max(1000).describe("Absolute URL."),
  summary: z.string().min(1).max(500),
  citations: z.array(CitationToolSchema).min(1).max(4),
});

export const AnswerToolInputSchema = z.object({
  items: z.array(ResearchItemToolSchema).min(1).max(5),
});

export const SearchToolInputSchema = z.object({
  query: z.string().min(1).max(300),
  reason: z.string().min(1).max(280),
});

export const SearchResultSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  highlights: z.array(z.string()),
});

export type SearchResult = z.infer<typeof SearchResultSchema>;
export type ResearchItem = z.infer<typeof ResearchItemSchema>;

export function modelName(): string {
  return process.env.MODEL_NAME || "gpt-4.1";
}

export function model() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required.");
  }
  return openai(modelName());
}

export function compactStrings(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function printRunHeader(): void {
  console.log(`query: ${defaultQuery}`);
  console.log(`mode: live / ${modelName()}`);
}

export function printSection(title: string): void {
  console.log(`\n=== ${title} ===`);
}

export function printToolCall(name: string, input: unknown): void {
  console.log(`\n> tool call: ${name}`);
  console.log(JSON.stringify(input, null, 2));
}

export function printToolResult(name: string, output: unknown): void {
  console.log(`\n< tool result: ${name}`);
  console.log(JSON.stringify(output, null, 2));
}

export function printItems(items: ResearchItem[]): void {
  console.log("\nStructured Items");
  items.forEach((item, index) => {
    console.log(`\n${index + 1}. ${item.name}`);
    console.log(`   ${item.summary}`);
    console.log(`   URL: ${item.url}`);
    console.log("   Citations:");
    for (const citation of item.citations) {
      const title = citation.title ? `${citation.title} ` : "";
      console.log(`   - ${title}${citation.url}`);
    }
  });
  console.log("");
}

export async function searchTool(
  input: z.infer<typeof SearchToolInputSchema>,
): Promise<SearchResult[]> {
  printToolCall("search_tool", input);

  const apiKey = process.env.EXA_API_KEY;
  if (!apiKey) {
    throw new Error("EXA_API_KEY is required for live search.");
  }

  const exa = new Exa(apiKey);
  const response = await exa.search(input.query, {
    type: "auto",
    numResults: 5,
    contents: { highlights: true },
  });

  const results = response.results
    .map((result) =>
      SearchResultSchema.parse({
        title: result.title || "Untitled result",
        url: result.url,
        highlights: compactStrings(result.highlights).slice(0, 3),
      }),
    )
    .filter((result) => result.highlights.length > 0)
    .slice(0, 5);

  printToolResult("search_tool", results);
  return results;
}

export async function runIfEntrypoint(moduleUrl: string, run: () => Promise<void>): Promise<void> {
  const entrypoint = process.argv[1];
  if (!entrypoint) {
    return;
  }
  if (moduleUrl === pathToFileURL(entrypoint).href) {
    await run();
  }
}
