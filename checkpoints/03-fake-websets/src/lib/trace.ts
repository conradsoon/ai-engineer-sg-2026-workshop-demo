import { nanoid } from "nanoid";
import {
  CandidateIdSchema,
  EnrichmentIdSchema,
  RunIdSchema,
  TraceEventSchema,
  TraceIdSchema,
  type CandidateId,
  type EnrichmentId,
  type Run,
  type RunId,
  type TraceEvent,
  type TraceInput,
} from "./schemas.js";

export function createRunId(): RunId {
  return RunIdSchema.parse(`run_${nanoid(10)}`);
}

export function createCandidateId(): CandidateId {
  return CandidateIdSchema.parse(`cand_${nanoid(10)}`);
}

export function createEnrichmentId(): EnrichmentId {
  return EnrichmentIdSchema.parse(`enr_${nanoid(10)}`);
}

export function createToolCallId(): string {
  return `tool_${nanoid(8)}`;
}

export function createTrace(runId: RunId, input: TraceInput): TraceEvent {
  return TraceEventSchema.parse({
    id: TraceIdSchema.parse(`trace_${nanoid(10)}`),
    runId,
    ...input,
    createdAt: new Date().toISOString(),
  });
}

export function appendTrace(run: Run, input: TraceInput): TraceEvent {
  const trace = createTrace(run.id, input);
  run.traces.push(trace);
  run.updatedAt = new Date().toISOString();
  return trace;
}
