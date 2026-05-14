import { schemaAgent } from "../agents/schema-agent.js";
import { prospectingAgent } from "../agents/prospecting-agent.js";
import { researchCandidates } from "../agents/research-agent.js";
import { buildResults } from "./result-builder.js";
import { safeErrorMessage } from "./errors.js";
import {
  RunResponseSchema,
  RunSchema,
  type Run,
  type RunEvent,
  type RunRequest,
  type RunResponse,
  type TraceInput,
} from "./schemas.js";
import { appendTrace, createRunId } from "./trace.js";

export function createEmptyRun(query: string): Run {
  const now = new Date().toISOString();
  return RunSchema.parse({
    id: createRunId(),
    query,
    status: "idle",
    schema: null,
    candidates: [],
    enrichments: [],
    results: [],
    traces: [],
    createdAt: now,
    updatedAt: now,
  });
}

export async function runPipeline(request: RunRequest): Promise<RunResponse> {
  const run = createEmptyRun(request.query);
  return runPipelineOnRun(run, request);
}

export async function runPipelineOnRun(run: Run, request: RunRequest): Promise<RunResponse> {
  run.status = "running";
  const events: RunEvent[] = [];

  const emit = (input: TraceInput) => {
    const trace = appendTrace(run, input);
    events.push({ type: "trace", trace });
  };

  try {
    const schema = await schemaAgent({
      query: request.query,
      mode: request.mode,
      onTrace: emit,
    });
    run.schema = schema;
    run.updatedAt = new Date().toISOString();
    events.push({ type: "schema_committed", schema });

    const candidates = await prospectingAgent({
      query: request.query,
      schema,
      mode: request.mode,
      maxSearches: Math.min(request.maxSearches ?? 3, 4),
      maxCandidates: Math.min(request.maxCandidates ?? 6, 8),
      onTrace: emit,
    });
    run.candidates = candidates;
    run.updatedAt = new Date().toISOString();
    events.push({ type: "candidates_committed", candidates });

    const enrichments = await researchCandidates({
      query: request.query,
      schema,
      candidates,
      mode: request.mode,
      concurrency: 3,
      onTrace: emit,
    });
    run.enrichments = enrichments;
    run.updatedAt = new Date().toISOString();
    events.push({ type: "enrichments_committed", enrichments });

    emit({
      agent: "result-builder",
      type: "agent_started",
      message: "Building deterministic result rows.",
    });
    const results = buildResults({ schema, enrichments });
    run.results = results;
    emit({
      agent: "result-builder",
      type: "agent_completed",
      message: `Committed ${results.length} result rows.`,
    });
    events.push({ type: "results_committed", results });

    run.status = "completed";
    run.updatedAt = new Date().toISOString();
    events.push({ type: "completed" });
  } catch (error) {
    const message = safeErrorMessage(error);
    run.status = "failed";
    run.updatedAt = new Date().toISOString();
    emit({ agent: "result-builder", type: "error", message });
    events.push({ type: "error", message });
  }

  return RunResponseSchema.parse({ run, events });
}
