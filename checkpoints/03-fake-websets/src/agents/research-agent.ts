import { generateText, hasToolCall, stepCountIs, tool } from "ai";
import pLimit from "p-limit";
import {
  EnrichmentAnswerSchema,
  EnrichmentKeySchema,
  EnrichmentSchema,
  ThinkingToolInputSchema,
  type CandidateId,
  type Candidate,
  type Enrichment,
  type EnrichmentDraft,
  type GeneratedSchema,
  type TraceInput,
} from "../lib/schemas.js";
import { workshopModel } from "../lib/models.js";
import { snapshotEnrichments } from "../lib/snapshots.js";
import { createEnrichmentId, createToolCallId } from "../lib/trace.js";
import { validateEnrichmentSet } from "../lib/runtime-validation.js";
import { safeErrorMessage } from "../lib/errors.js";

const maxLiveResearchAnswerAttempts = 3;

const system = `You are a careful web research agent.

You are the third agent in a three-agent pipeline:
1. The schema agent generated the schema you will receive.
2. The prospecting agent found the candidate you will receive.
3. You produce cited enrichments for that candidate.
4. Deterministic code will validate your enrichments and build the final table.

Use only the supplied candidate title, URL, and highlights. Do not browse. Do not use outside knowledge.

Rules:
- Use thinking_tool once per attempt as a concise public scratchpad for the enrichment pass.
- thinking_tool.thought is freeform, but keep it UI-safe and do not include unsupported claims.
- For every enrichment spec, return exactly one EnrichmentDraft object.
- Do not include id, candidateId, or createdAt.
- The enrichment key, label, and type must exactly match the spec.
- All type values must be exact uppercase literals copied from the spec.
- For CRITERION specs, return data.type = "CRITERION" and decision = "YES", "NO", or "UNCLEAR".
- For non-CRITERION specs, return data.type matching the spec and a value. Use null when evidence cannot support a value.
- Never use lowercase type values.
- Every enrichment must include reasoning, confidence, and citations.
- Citations must use only the candidate URL or URLs present in supplied evidence.
- Prefer UNCLEAR over YES when evidence is weak.
- Finish only by calling answer_tool.`;

const answerShapeExample = `Example EnrichmentDraft shapes:
[
  {
    "key": "web_search_api",
    "label": "Web search API",
    "type": "CRITERION",
    "data": { "type": "CRITERION", "decision": "YES" },
    "reasoning": "The supplied highlight explicitly mentions a web search API.",
    "confidence": "high",
    "citations": [{ "url": "https://example.com/", "title": "Example Search", "quote": "web search API" }]
  },
  {
    "key": "system",
    "label": "System",
    "type": "TEXT",
    "data": { "type": "TEXT", "value": "Example Search" },
    "reasoning": "The candidate title gives the system name.",
    "confidence": "high",
    "citations": [{ "url": "https://example.com/", "title": "Example Search" }]
  }
]`;

function normalizeEnrichments(candidate: Candidate, drafts: EnrichmentDraft[]): Enrichment[] {
  return drafts.map((draft) =>
    EnrichmentSchema.parse({
      ...draft,
      id: createEnrichmentId(),
      candidateId: candidate.id,
      key: EnrichmentKeySchema.parse(draft.key),
      createdAt: new Date().toISOString(),
    }),
  );
}

function enrichmentSummaries(
  enrichments: EnrichmentDraft[],
): { key: string; type: string; value: string; citations: number }[] {
  return enrichments.map((enrichment) => ({
    key: enrichment.key,
    type: enrichment.type,
    value:
      enrichment.data.type === "CRITERION"
        ? enrichment.data.decision
        : String(enrichment.data.value ?? "null"),
    citations: enrichment.citations.length,
  }));
}

type CandidateResearchSuccess = {
  candidateId: CandidateId;
  ok: true;
  enrichments: Enrichment[];
};

type CandidateResearchFailure = {
  candidateId: CandidateId;
  ok: false;
  message: string;
};

type CandidateResearchResult = CandidateResearchSuccess | CandidateResearchFailure;

function buildResearchPrompt(args: {
  query: string;
  schema: GeneratedSchema;
  candidate: Candidate;
  attempt: number;
  previousFailure: string | null;
}): string {
  const retryInstructions = args.previousFailure
    ? `\n\nPrevious answer attempt failed: ${args.previousFailure}\n\nRepair the previous failure. You must call answer_tool with every requested enrichment key exactly once. Do not return prose.`
    : "";

  return `User query:\n${args.query}\n\nGenerated schema:\n${JSON.stringify(args.schema, null, 2)}\n\nCandidate:\n${JSON.stringify(args.candidate, null, 2)}\n\n${answerShapeExample}\n\nAnswer attempt ${args.attempt}/${maxLiveResearchAnswerAttempts}. Return cited enrichments for this candidate by calling answer_tool with { enrichments }.${retryInstructions}`;
}

async function researchOneCandidate(args: {
  query: string;
  schema: GeneratedSchema;
  candidate: Candidate;
  mode: "live" | "snapshot";
  onTrace: (input: TraceInput) => void;
}): Promise<Enrichment[]> {
  args.onTrace({
    agent: "research",
    type: "agent_started",
    candidateId: args.candidate.id,
    message: `Researching ${args.candidate.title}.`,
  });

  if (args.mode === "snapshot") {
    const enrichments = snapshotEnrichments().filter(
      (enrichment) => enrichment.candidateId === args.candidate.id,
    );
    const toolCallId = createToolCallId();
    args.onTrace({
      agent: "research",
      type: "tool_called",
      toolName: "answer_tool",
      toolCallId,
      candidateId: args.candidate.id,
      message: "answer_tool received snapshot enrichments.",
      input: {
        candidateId: args.candidate.id,
        candidateTitle: args.candidate.title,
        enrichments: enrichmentSummaries(enrichments),
      },
    });
    args.onTrace({
      agent: "research",
      type: "tool_returned",
      toolName: "answer_tool",
      toolCallId,
      candidateId: args.candidate.id,
      message: "answer_tool returned ok.",
      output: { ok: true, enrichments: enrichments.length },
    });
    args.onTrace({
      agent: "research",
      type: "answer_committed",
      toolName: "answer_tool",
      toolCallId,
      candidateId: args.candidate.id,
      message: `Committed ${enrichments.length} snapshot enrichments.`,
    });
    args.onTrace({
      agent: "research",
      type: "agent_completed",
      candidateId: args.candidate.id,
      message: `Research completed for ${args.candidate.title}.`,
    });
    return enrichments;
  }

  let committed: Enrichment[] | null = null;
  let previousFailure: string | null = null;

  for (let attempt = 1; attempt <= maxLiveResearchAnswerAttempts; attempt += 1) {
    let validationFailureWasTraced = false;
    let attemptThrew = false;

    if (attempt > 1) {
      args.onTrace({
        agent: "research",
        type: "agent_started",
        candidateId: args.candidate.id,
        message: `Retrying answer_tool attempt ${attempt}/${maxLiveResearchAnswerAttempts}.`,
      });
    }

    try {
      await generateText({
        model: workshopModel(),
        system,
        prompt: buildResearchPrompt({
          query: args.query,
          schema: args.schema,
          candidate: args.candidate,
          attempt,
          previousFailure,
        }),
        tools: {
          thinking_tool: tool({
            description: "Emit a concise freeform public reasoning note for the UI trace.",
            strict: true,
            inputSchema: ThinkingToolInputSchema,
            execute: async (input) => {
              const toolCallId = createToolCallId();
              args.onTrace({
                agent: "research",
                type: "tool_called",
                toolName: "thinking_tool",
                toolCallId,
                candidateId: args.candidate.id,
                message: `thinking_tool attempt ${attempt}/${maxLiveResearchAnswerAttempts}.`,
                input,
              });
              args.onTrace({
                agent: "research",
                type: "thinking",
                toolName: "thinking_tool",
                toolCallId,
                candidateId: args.candidate.id,
                message: input.thought,
                input,
              });
              args.onTrace({
                agent: "research",
                type: "tool_returned",
                toolName: "thinking_tool",
                toolCallId,
                candidateId: args.candidate.id,
                message: "thinking_tool returned ok.",
                output: { ok: true },
              });
              return { ok: true };
            },
          }),
          answer_tool: tool({
            description:
              "Commit cited enrichment drafts for one candidate. Copy key, label, and exact uppercase type literals from the generated schema.",
            inputSchema: EnrichmentAnswerSchema,
            execute: async (input) => {
              const toolCallId = createToolCallId();
              args.onTrace({
                agent: "research",
                type: "tool_called",
                toolName: "answer_tool",
                toolCallId,
                candidateId: args.candidate.id,
                message: `answer_tool attempt ${attempt}/${maxLiveResearchAnswerAttempts}.`,
                input: {
                  candidateId: args.candidate.id,
                  candidateTitle: args.candidate.title,
                  attempt,
                  enrichments: input.enrichments,
                },
              });

              const parsed = (() => {
                try {
                  return EnrichmentAnswerSchema.parse(input);
                } catch (error) {
                  const message = safeErrorMessage(error);
                  validationFailureWasTraced = true;
                  args.onTrace({
                    agent: "research",
                    type: "validation_failed",
                    toolCallId,
                    candidateId: args.candidate.id,
                    message: `Attempt ${attempt}/${maxLiveResearchAnswerAttempts} failed answer_tool input parsing: ${message}`,
                  });
                  throw error;
                }
              })();
              try {
                validateEnrichmentSet(parsed.enrichments, args.schema);
              } catch (error) {
                const message = safeErrorMessage(error);
                validationFailureWasTraced = true;
                args.onTrace({
                  agent: "research",
                  type: "validation_failed",
                  toolCallId,
                  candidateId: args.candidate.id,
                  message: `Attempt ${attempt}/${maxLiveResearchAnswerAttempts} failed runtime validation: ${message}`,
                });
                throw error;
              }

              committed = normalizeEnrichments(args.candidate, parsed.enrichments);
              args.onTrace({
                agent: "research",
                type: "validation_passed",
                toolCallId,
                candidateId: args.candidate.id,
                message: `Attempt ${attempt}/${maxLiveResearchAnswerAttempts} matched the generated schema.`,
              });
              args.onTrace({
                agent: "research",
                type: "tool_returned",
                toolName: "answer_tool",
                toolCallId,
                candidateId: args.candidate.id,
                message: "answer_tool returned ok.",
                output: { ok: true, enrichments: committed.length },
              });
              args.onTrace({
                agent: "research",
                type: "answer_committed",
                toolName: "answer_tool",
                toolCallId,
                candidateId: args.candidate.id,
                message: `Committed ${committed.length} enrichments.`,
              });
              return { ok: true };
            },
          }),
        },
        prepareStep: ({ stepNumber }) =>
          stepNumber === 0
            ? { toolChoice: { type: "tool", toolName: "thinking_tool" } }
            : { toolChoice: { type: "tool", toolName: "answer_tool" } },
        stopWhen: [hasToolCall("answer_tool"), stepCountIs(5)],
      });
    } catch (error) {
      attemptThrew = true;
      previousFailure = safeErrorMessage(error);
      if (!validationFailureWasTraced) {
        args.onTrace({
          agent: "research",
          type: "validation_failed",
          candidateId: args.candidate.id,
          message: `Attempt ${attempt}/${maxLiveResearchAnswerAttempts} failed before commit: ${previousFailure}`,
        });
      }
    }

    if (committed) {
      break;
    }

    if (!attemptThrew) {
      previousFailure = "The model did not call answer_tool.";
      args.onTrace({
        agent: "research",
        type: "validation_failed",
        candidateId: args.candidate.id,
        message: `Attempt ${attempt}/${maxLiveResearchAnswerAttempts} did not call answer_tool.`,
      });
    }
  }

  if (!committed) {
    args.onTrace({
      agent: "research",
      type: "validation_failed",
      candidateId: args.candidate.id,
      message: `Research agent did not commit answer_tool after ${maxLiveResearchAnswerAttempts} attempts.`,
    });
    throw new Error(
      `Research agent did not commit answer_tool after ${maxLiveResearchAnswerAttempts} attempts for ${args.candidate.title}. Last failure: ${previousFailure ?? "unknown"}`,
    );
  }

  args.onTrace({
    agent: "research",
    type: "agent_completed",
    candidateId: args.candidate.id,
    message: `Research completed for ${args.candidate.title}.`,
  });
  return committed;
}

export async function researchCandidates(args: {
  query: string;
  schema: GeneratedSchema;
  candidates: Candidate[];
  mode: "live" | "snapshot";
  concurrency: number;
  onTrace: (input: TraceInput) => void;
}): Promise<Enrichment[]> {
  const limit = pLimit(args.concurrency);
  const groups = await Promise.all(
    args.candidates.map((candidate) =>
      limit(async (): Promise<CandidateResearchResult> => {
        try {
          const enrichments = await researchOneCandidate({
            query: args.query,
            schema: args.schema,
            candidate,
            mode: args.mode,
            onTrace: args.onTrace,
          });
          return { candidateId: candidate.id, ok: true, enrichments };
        } catch (error) {
          const message = safeErrorMessage(error);
          args.onTrace({
            agent: "research",
            type: "error",
            candidateId: candidate.id,
            message,
          });
          return { candidateId: candidate.id, ok: false, message };
        }
      }),
    ),
  );
  const enrichments = groups.flatMap((group) => (group.ok ? group.enrichments : []));
  if (enrichments.length === 0 && groups.some((group) => !group.ok)) {
    throw new Error("Research failed for every candidate.");
  }
  return enrichments;
}
