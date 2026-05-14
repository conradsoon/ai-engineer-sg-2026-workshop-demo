import { generateText, hasToolCall, stepCountIs, tool } from "ai";
import {
  CandidateSchema,
  ProspectingAnswerSchema,
  ProspectingToolAnswerSchema,
  SearchToolInputSchema,
  ThinkingToolInputSchema,
  type Candidate,
  type CandidateDraft,
  type GeneratedSchema,
  type TraceInput,
} from "../lib/schemas.js";
import { searchCandidateDrafts } from "../lib/exa.js";
import { workshopModel } from "../lib/models.js";
import { snapshotCandidates } from "../lib/snapshots.js";
import { createCandidateId, createToolCallId } from "../lib/trace.js";

const system = `You are a web prospecting agent.

You are the second agent in a three-agent pipeline:
1. The schema agent already generated the schema you will receive.
2. You search the web for candidate results that may satisfy that schema.
3. A research agent will later verify and enrich each candidate you submit.
4. Deterministic code will turn those enrichments into the final table.

Your job is to find candidate web results that might satisfy the generated schema.
You do not verify candidates. You only find plausible candidates with useful highlights.

Rules:
- Inspect the generated schema before searching.
- Use thinking_tool before the first search and after search results as a concise public scratchpad for the UI.
- thinking_tool.thought is freeform, but keep it UI-safe and do not include unsupported claims.
- Search for candidates likely to satisfy the CRITERION enrichments.
- A candidate is usually the search API provider, seller, vendor, product, project, company, paper, or source requested by the user.
- Do not submit buyer/customer pages as candidates unless the user explicitly asked to find buyers/customers.
- For search API provider queries, prefer product pages, API docs, developer pages, and official docs over comparison posts.
- For queries about companies selling to a segment, search for vendor pages, customer stories, partner pages, or case studies where the vendor is the candidate.
- Prefer precise searches over broad vague searches.
- Deduplicate by URL.
- Candidate highlights must come from search_tool results.
- If search_tool returns no candidates and you still have search budget, search again with a broader vendor/product query.
- Do not invent candidates.
- Commit candidates only by calling answer_tool.`;

function normalizeCandidates(drafts: CandidateDraft[], maxCandidates: number): Candidate[] {
  const seen = new Set<string>();
  const candidates = new Array<Candidate>();
  for (const draft of drafts) {
    if (seen.has(draft.url)) {
      continue;
    }
    seen.add(draft.url);
    candidates.push(
      CandidateSchema.parse({
        ...draft,
        id: createCandidateId(),
        seenAt: new Date().toISOString(),
      }),
    );
    if (candidates.length >= maxCandidates) {
      break;
    }
  }
  return candidates;
}

function hasCommittedCandidates(candidates: Candidate[] | null): candidates is Candidate[] {
  return candidates !== null && candidates.length > 0;
}

function candidateSummaries(
  candidates: CandidateDraft[],
): { title: string; url: string; highlights: string[] }[] {
  return candidates.map((candidate) => ({
    title: candidate.title,
    url: candidate.url,
    highlights: candidate.highlights.slice(0, 2),
  }));
}

export async function prospectingAgent(args: {
  query: string;
  schema: GeneratedSchema;
  mode: "live" | "snapshot";
  maxSearches: number;
  maxCandidates: number;
  onTrace: (input: TraceInput) => void;
}): Promise<Candidate[]> {
  args.onTrace({
    agent: "prospecting",
    type: "agent_started",
    message: "Searching for candidate rows.",
  });

  if (args.mode === "snapshot") {
    const candidates = snapshotCandidates().slice(0, args.maxCandidates);
    const toolCallId = createToolCallId();
    args.onTrace({
      agent: "prospecting",
      type: "tool_called",
      toolName: "answer_tool",
      toolCallId,
      message: "answer_tool received snapshot candidate drafts.",
      input: { candidates: candidateSummaries(candidates) },
    });
    args.onTrace({
      agent: "prospecting",
      type: "tool_returned",
      toolName: "answer_tool",
      toolCallId,
      message: "answer_tool returned ok.",
      output: { ok: true, candidates: candidates.length },
    });
    args.onTrace({
      agent: "prospecting",
      type: "answer_committed",
      toolName: "answer_tool",
      toolCallId,
      message: `Committed ${candidates.length} snapshot candidates.`,
    });
    args.onTrace({
      agent: "prospecting",
      type: "agent_completed",
      message: "Prospecting agent completed.",
    });
    return candidates;
  }

  let committed: Candidate[] | null = null;
  let searches = 0;
  let latestSearchResultCount = 0;

  await generateText({
    model: workshopModel(),
    system,
    prompt: `User query:\n${args.query}\n\nGenerated schema:\n${JSON.stringify(args.schema, null, 2)}\n\nUse at most ${args.maxSearches} search_tool calls. Return exactly ${args.maxCandidates} CandidateDraft objects when search_tool returns at least ${args.maxCandidates} usable results; otherwise return every usable result. Search for the entities that should become rows in the final table, not adjacent buyers or customers. Use search_tool first, then call answer_tool with { candidates }.`,
    tools: {
      thinking_tool: tool({
        description: "Emit a concise freeform public reasoning note for the UI trace.",
        strict: true,
        inputSchema: ThinkingToolInputSchema,
        execute: async (input) => {
          const toolCallId = createToolCallId();
          args.onTrace({
            agent: "prospecting",
            type: "tool_called",
            toolName: "thinking_tool",
            toolCallId,
            message: "thinking_tool received a prospecting status note.",
            input,
          });
          args.onTrace({
            agent: "prospecting",
            type: "thinking",
            toolName: "thinking_tool",
            toolCallId,
            message: input.thought,
            input,
          });
          args.onTrace({
            agent: "prospecting",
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
        description: "Search the web with Exa and return candidate drafts with highlights.",
        strict: true,
        inputSchema: SearchToolInputSchema,
        execute: async ({ query, reason }) => {
          const toolCallId = createToolCallId();
          searches += 1;
          if (searches > args.maxSearches) {
            throw new Error(`Exceeded maxSearches=${args.maxSearches}`);
          }
          args.onTrace({
            agent: "prospecting",
            type: "tool_called",
            toolName: "search_tool",
            toolCallId,
            message: reason,
            input: { query, reason, limit: args.maxCandidates },
          });
          const results = await searchCandidateDrafts(query, reason, args.maxCandidates);
          latestSearchResultCount = results.length;
          args.onTrace({
            agent: "prospecting",
            type: "tool_returned",
            toolName: "search_tool",
            toolCallId,
            message: `Returned ${results.length} highlighted candidates.`,
            output: { resultCount: results.length, candidates: candidateSummaries(results) },
          });
          return results;
        },
      }),
      answer_tool: tool({
        description: "Commit candidate drafts.",
        strict: true,
        inputSchema: ProspectingToolAnswerSchema,
        execute: async (input) => {
          const toolCallId = createToolCallId();
          args.onTrace({
            agent: "prospecting",
            type: "tool_called",
            toolName: "answer_tool",
            toolCallId,
            message: "answer_tool received candidate drafts.",
            input,
          });
          const parsed = ProspectingAnswerSchema.parse(input);
          committed = normalizeCandidates(parsed.candidates, args.maxCandidates);
          if (
            latestSearchResultCount >= args.maxCandidates &&
            committed.length < args.maxCandidates
          ) {
            throw new Error(
              `Expected ${args.maxCandidates} committed candidates after search_tool returned ${latestSearchResultCount}`,
            );
          }
          args.onTrace({
            agent: "prospecting",
            type: "validation_passed",
            toolCallId,
            message: "Candidate drafts passed validation.",
          });
          args.onTrace({
            agent: "prospecting",
            type: "tool_returned",
            toolName: "answer_tool",
            toolCallId,
            message: "answer_tool returned ok.",
            output: { ok: true, candidates: committed.length },
          });
          args.onTrace({
            agent: "prospecting",
            type: "answer_committed",
            toolName: "answer_tool",
            toolCallId,
            message: `Committed ${committed.length} candidates.`,
          });
          return { ok: true };
        },
      }),
    },
    prepareStep: ({ stepNumber }) => {
      if (stepNumber === 0) {
        return { toolChoice: { type: "tool", toolName: "thinking_tool" } };
      }
      if (searches === 0 || (latestSearchResultCount === 0 && searches < args.maxSearches)) {
        return { toolChoice: { type: "tool", toolName: "search_tool" } };
      }
      if (stepNumber === searches + 1) {
        return { toolChoice: { type: "tool", toolName: "thinking_tool" } };
      }
      return { toolChoice: { type: "tool", toolName: "answer_tool" } };
    },
    stopWhen: [hasToolCall("answer_tool"), stepCountIs(args.maxSearches + 5)],
  });

  if (!hasCommittedCandidates(committed)) {
    args.onTrace({
      agent: "prospecting",
      type: "validation_failed",
      message: "Prospecting agent did not commit any candidates.",
    });
    throw new Error("Prospecting agent did not commit any candidates.");
  }

  args.onTrace({
    agent: "prospecting",
    type: "agent_completed",
    message: "Prospecting agent completed.",
  });
  return committed;
}
