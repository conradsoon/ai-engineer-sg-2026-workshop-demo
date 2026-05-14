import { openai } from "@ai-sdk/openai";
import { generateText, hasToolCall, stepCountIs, tool } from "ai";
import dotenv from "dotenv";
import { Exa } from "exa-js";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ProspectusAnswerSchema,
  ProspectusAnswerToolSchema,
  SearchResultSchema,
  SearchToolInputSchema,
  ThinkingToolInputSchema,
  TraceEventSchema,
  type ProductRun,
  type ProductRunRequest,
  type ProspectusAnswer,
  type SearchResult,
  type SearchToolInput,
  type TraceEvent,
} from "./product-schemas.js";

const sourceDir = path.dirname(fileURLToPath(import.meta.url));
const checkpointRoot = path.resolve(sourceDir, "..");
const workshopRoot = path.resolve(checkpointRoot, "../..");

dotenv.config({ path: path.join(workshopRoot, ".env"), quiet: true, override: true });
dotenv.config({ path: path.join(checkpointRoot, ".env"), quiet: true, override: true });
dotenv.config({ quiet: true });

export const defaultProductQuery = "Research Exa and make a compact company prospectus.";
const highlightedSearchResults = 10;
const maxHighlightCharacters = 420;

type TraceInput = {
  type: TraceEvent["type"];
  message: string;
  toolName?: TraceEvent["toolName"];
  toolCallId?: string;
  input?: unknown;
  output?: unknown;
};

function modelName(): string {
  return process.env.MODEL_NAME || "gpt-4.1";
}

function model() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required.");
  }
  return openai(modelName());
}

function now(): string {
  return new Date().toISOString();
}

function createId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

export function createProductRun(request: ProductRunRequest): ProductRun {
  const createdAt = now();
  return {
    id: createId("run"),
    query: request.query,
    status: "running",
    answer: null,
    traces: [],
    error: null,
    createdAt,
    updatedAt: createdAt,
  };
}

function appendTrace(run: ProductRun, input: TraceInput): TraceEvent {
  const trace = TraceEventSchema.parse({
    id: createId("trace"),
    runId: run.id,
    agent: "prospectus-research",
    type: input.type,
    message: input.message,
    toolName: input.toolName ?? null,
    toolCallId: input.toolCallId ?? null,
    input: input.input ?? null,
    output: input.output ?? null,
    createdAt: now(),
  });
  run.traces.push(trace);
  run.updatedAt = trace.createdAt;
  return trace;
}

function compactStrings(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map(compactHighlight);
}

function compactHighlight(value: string): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxHighlightCharacters) {
    return normalized;
  }
  return `${normalized.slice(0, maxHighlightCharacters - 3)}...`;
}

function compactSearchResults(
  results: SearchResult[],
): { title: string; url: string; highlights: string[] }[] {
  return results.map((result) => ({
    title: result.title,
    url: result.url,
    highlights: result.highlights.slice(0, 2),
  }));
}

async function searchWeb(input: SearchToolInput, limit: number): Promise<SearchResult[]> {
  if (!process.env.EXA_API_KEY) {
    throw new Error("EXA_API_KEY is required.");
  }

  const exa = new Exa(process.env.EXA_API_KEY);
  const response = await exa.search(input.query, {
    type: "auto",
    numResults: limit,
    contents: { highlights: true },
  });

  return response.results
    .map((result) =>
      SearchResultSchema.parse({
        title: result.title || "Untitled result",
        url: result.url,
        highlights: compactStrings(result.highlights).slice(0, 2),
      }),
    )
    .filter((result) => result.highlights.length > 0)
    .slice(0, limit);
}

const systemPrompt = `## GUIDANCE

You are a company research agent that writes a compact prospectus for search API providers.

Given one search API provider or product, search the web with Exa and produce a sourced company prospectus.

Rules:
- Search before answering.
- Do not grade the company.
- Do not prospect for multiple companies.
- Return exactly one prospectus object.
- Use highlights as evidence.
- Every product, core technology, user/customer segment, and news article must include citations.
- Use null when a field is not supported by evidence.
- Do not invent facts.
- Keep thinking_tool notes concise, public, and user-facing.

## TOOLS AVAILABLE

- thinking_tool({ thought }): emit a short public progress note for the UI trace.
- search_tool({ query, reason }): search Exa and return compact highlighted web evidence.
- answer_tool({ prospectus }): commit the final structured company prospectus.

## EXAMPLES

Good cited item:
{
  "name": "Example API",
  "description": "A developer API for searching and retrieving web content.",
  "url": "https://example.com/docs",
  "citations": [
    {
      "url": "https://example.com/docs",
      "title": "Example API Docs",
      "quote": "Short quote or highlight fragment supporting the claim."
    }
  ]
}

Good citation behavior:
- Cite the source that supports the exact claim.
- Prefer short quotes copied from returned highlights.
- Use null for unsupported optional fields.
- Do not cite a URL that did not appear in the observed search results.

## OUTPUT CONTRACT

Finish only by calling answer_tool({ prospectus }).
The app validates this object with Zod, then renders the prospectus and citations.`;

function prompt(query: string, maxItems: number): string {
  return `## USER INPUT

Request:
${query}

Return at most:
- ${maxItems} main products
- ${maxItems} core technologies
- ${maxItems} user/customer segments
- ${maxItems} recent news/articles

Each search_tool call returns up to ${highlightedSearchResults} highlighted results. Use returned highlights as the evidence base.

Suggested search loop:
1. Company overview, category, and industry.
2. Search APIs, docs, main products, and core technologies.
3. Users, customers, use cases, and news/articles.

Read the request, call tools, observe highlighted evidence, then commit typed output through answer_tool({ prospectus }).`;
}

export async function runProductResearchOnRun(
  run: ProductRun,
  request: ProductRunRequest,
): Promise<void> {
  const maxItems = Math.min(request.maxItems, 5);
  let committed: ProspectusAnswer | null = null;

  appendTrace(run, {
    type: "agent_started",
    message: "Started one-loop search API provider prospectus agent.",
  });

  try {
    await generateText({
      model: model(),
      system: systemPrompt,
      prompt: prompt(request.query, maxItems),
      tools: {
        thinking_tool: tool({
          description: "Emit a concise freeform public reasoning note for the UI trace.",
          strict: true,
          inputSchema: ThinkingToolInputSchema,
          execute: async (input) => {
            const toolCallId = createId("tool");
            appendTrace(run, {
              type: "tool_called",
              toolName: "thinking_tool",
              toolCallId,
              message: "thinking_tool received a public status note.",
              input,
            });
            appendTrace(run, {
              type: "thinking",
              toolName: "thinking_tool",
              toolCallId,
              message: input.thought,
              input,
            });
            appendTrace(run, {
              type: "tool_returned",
              toolName: "thinking_tool",
              toolCallId,
              message: "thinking_tool returned ok.",
              output: { ok: true },
            });
            return { ok: true };
          },
        }),
        search_tool: tool({
          description: "Search the web with Exa and return compact highlights.",
          strict: true,
          inputSchema: SearchToolInputSchema,
          execute: async (input) => {
            const toolCallId = createId("tool");
            appendTrace(run, {
              type: "tool_called",
              toolName: "search_tool",
              toolCallId,
              message: input.reason,
              input: { ...input, limit: highlightedSearchResults },
            });
            const results = await searchWeb(input, highlightedSearchResults);
            appendTrace(run, {
              type: "tool_returned",
              toolName: "search_tool",
              toolCallId,
              message: `Returned ${results.length} highlighted results.`,
              output: {
                resultCount: results.length,
                results: compactSearchResults(results),
              },
            });
            return results;
          },
        }),
        answer_tool: tool({
          description: "Commit the final cited company prospectus.",
          strict: true,
          inputSchema: ProspectusAnswerToolSchema,
          execute: async (input) => {
            const toolCallId = createId("tool");
            appendTrace(run, {
              type: "tool_called",
              toolName: "answer_tool",
              toolCallId,
              message: "answer_tool received the company prospectus.",
              input,
            });
            const parsedToolInput = ProspectusAnswerToolSchema.parse(input);
            const parsed = ProspectusAnswerSchema.parse(parsedToolInput);
            committed = parsed;
            appendTrace(run, {
              type: "validation_passed",
              toolName: "answer_tool",
              toolCallId,
              message: "Company prospectus passed Zod validation.",
            });
            appendTrace(run, {
              type: "tool_returned",
              toolName: "answer_tool",
              toolCallId,
              message: "answer_tool returned ok.",
              output: {
                ok: true,
                products: parsed.prospectus.mainProducts.length,
                coreTechnologies: parsed.prospectus.coreTechnologies.length,
                usersAndCustomers: parsed.prospectus.usersAndCustomers.length,
                recentNews: parsed.prospectus.recentNews.length,
              },
            });
            appendTrace(run, {
              type: "answer_committed",
              toolName: "answer_tool",
              toolCallId,
              message: `Committed prospectus for ${parsed.prospectus.company}.`,
            });
            return { ok: true };
          },
        }),
      },
      prepareStep: ({ stepNumber }) => {
        if (stepNumber === 0 || stepNumber === 4) {
          return { toolChoice: { type: "tool", toolName: "thinking_tool" } };
        }
        if (stepNumber < 4) {
          return { toolChoice: { type: "tool", toolName: "search_tool" } };
        }
        return { toolChoice: { type: "tool", toolName: "answer_tool" } };
      },
      stopWhen: [hasToolCall("answer_tool"), stepCountIs(8)],
    });

    if (!committed) {
      throw new Error("Research agent did not commit a search API provider prospectus.");
    }

    run.answer = committed;
    run.status = "completed";
    run.updatedAt = now();
    appendTrace(run, {
      type: "agent_completed",
      message: "Search API provider prospectus agent completed.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown research error.";
    run.status = "failed";
    run.error = message;
    run.updatedAt = now();
    appendTrace(run, {
      type: "error",
      message,
    });
  }
}
