import { z } from "zod";

export const RunIdSchema = z.string().brand<"RunId">();
export const CandidateIdSchema = z.string().brand<"CandidateId">();
export const EnrichmentIdSchema = z.string().brand<"EnrichmentId">();
export const EnrichmentKeySchema = z
  .string()
  .regex(/^[a-z][a-z0-9_]*$/)
  .brand<"EnrichmentKey">();
export const TraceIdSchema = z.string().brand<"TraceId">();

export const DecisionSchema = z.enum(["YES", "NO", "UNCLEAR"]);
export const ConfidenceSchema = z.enum(["low", "medium", "high"]);
export const EnrichmentTypeSchema = z
  .enum(["CRITERION", "TEXT", "URL", "NUMBER", "BOOLEAN", "ENUM"])
  .describe("Exact uppercase enrichment type literal. Use ENUM for option sets.");

const CriterionSpecSchema = z.object({
  key: EnrichmentKeySchema,
  label: z.string().min(1).max(80),
  type: z.literal("CRITERION").describe('Exact uppercase literal "CRITERION".'),
  humanDescription: z.string().min(1).max(400),
  specificInstructions: z.string().min(1).max(1000),
  data: z.object({
    passWhen: z.string().min(1).max(500),
    failWhen: z.string().min(1).max(500),
    unclearWhen: z.string().min(1).max(500),
  }),
});

const TextSpecSchema = z.object({
  key: EnrichmentKeySchema,
  label: z.string().min(1).max(80),
  type: z.literal("TEXT").describe('Exact uppercase literal "TEXT".'),
  humanDescription: z.string().min(1).max(400),
  specificInstructions: z.string().min(1).max(1000),
  data: z.object({ maxLength: z.number().int().positive().max(500) }),
});

const UrlSpecSchema = z.object({
  key: EnrichmentKeySchema,
  label: z.string().min(1).max(80),
  type: z.literal("URL").describe('Exact uppercase literal "URL".'),
  humanDescription: z.string().min(1).max(400),
  specificInstructions: z.string().min(1).max(1000),
  data: z.object({ allowedSchemes: z.array(z.string()).min(1) }),
});

const NumberSpecSchema = z.object({
  key: EnrichmentKeySchema,
  label: z.string().min(1).max(80),
  type: z.literal("NUMBER").describe('Exact uppercase literal "NUMBER".'),
  humanDescription: z.string().min(1).max(400),
  specificInstructions: z.string().min(1).max(1000),
  data: z.object({ unit: z.string().nullable() }),
});

const BooleanSpecSchema = z.object({
  key: EnrichmentKeySchema,
  label: z.string().min(1).max(80),
  type: z.literal("BOOLEAN").describe('Exact uppercase literal "BOOLEAN".'),
  humanDescription: z.string().min(1).max(400),
  specificInstructions: z.string().min(1).max(1000),
  data: z.object({
    trueWhen: z.string().min(1).max(500),
    falseWhen: z.string().min(1).max(500),
  }),
});

const EnumSpecSchema = z.object({
  key: EnrichmentKeySchema,
  label: z.string().min(1).max(80),
  type: z.literal("ENUM").describe('Exact uppercase literal "ENUM". Use this for option sets.'),
  humanDescription: z.string().min(1).max(400),
  specificInstructions: z.string().min(1).max(1000),
  data: z.object({ options: z.array(z.string()).min(1).max(12) }),
});

export const EnrichmentSpecSchema = z.discriminatedUnion("type", [
  CriterionSpecSchema,
  TextSpecSchema,
  UrlSpecSchema,
  NumberSpecSchema,
  BooleanSpecSchema,
  EnumSpecSchema,
]);

export const GeneratedSchemaZod = z.object({
  enrichments: z.array(EnrichmentSpecSchema).min(4).max(9),
});

export const CitationSchema = z.object({
  url: z.string().url(),
  title: z.string().optional(),
  quote: z.string().max(500).optional(),
});

export const CandidateDraftSchema = z.object({
  title: z.string().min(1).max(160),
  url: z.string().url(),
  highlights: z.array(z.string()).min(1).max(8),
  sourceQuery: z.string().min(1).max(300),
  sourceReason: z.string().min(1).max(280),
});

const CandidateDraftToolInputSchema = z.object({
  title: z.string().min(1).max(160),
  url: z.string().min(1).max(1000).describe("Absolute result URL."),
  highlights: z.array(z.string()).min(1).max(8),
  sourceQuery: z.string().min(1).max(300),
  sourceReason: z.string().min(1).max(280),
});

export const CandidateSchema = CandidateDraftSchema.extend({
  id: CandidateIdSchema,
  seenAt: z.string(),
});

const CriterionEnrichmentDataSchema = z.object({
  type: z.literal("CRITERION").describe('Exact uppercase literal "CRITERION".'),
  decision: DecisionSchema,
});

const TextEnrichmentDataSchema = z.object({
  type: z.literal("TEXT").describe('Exact uppercase literal "TEXT".'),
  value: z.string().nullable(),
});

const UrlEnrichmentDataSchema = z.object({
  type: z.literal("URL").describe('Exact uppercase literal "URL".'),
  value: z.string().url().nullable(),
});

const NumberEnrichmentDataSchema = z.object({
  type: z.literal("NUMBER").describe('Exact uppercase literal "NUMBER".'),
  value: z.number().nullable(),
});

const BooleanEnrichmentDataSchema = z.object({
  type: z.literal("BOOLEAN").describe('Exact uppercase literal "BOOLEAN".'),
  value: z.boolean().nullable(),
});

const EnumEnrichmentDataSchema = z.object({
  type: z.literal("ENUM").describe('Exact uppercase literal "ENUM".'),
  value: z.string().nullable(),
});

export const EnrichmentDataSchema = z.discriminatedUnion("type", [
  CriterionEnrichmentDataSchema,
  TextEnrichmentDataSchema,
  UrlEnrichmentDataSchema,
  NumberEnrichmentDataSchema,
  BooleanEnrichmentDataSchema,
  EnumEnrichmentDataSchema,
]);

export const EnrichmentDraftSchema = z.object({
  key: z.string().min(1).max(80),
  label: z.string().min(1).max(80),
  type: EnrichmentTypeSchema,
  data: EnrichmentDataSchema,
  reasoning: z.string().min(1).max(800),
  confidence: ConfidenceSchema,
  citations: z.array(CitationSchema).min(1).max(5),
});

export const EnrichmentSchema = EnrichmentDraftSchema.extend({
  id: EnrichmentIdSchema,
  candidateId: CandidateIdSchema,
  key: EnrichmentKeySchema,
  createdAt: z.string(),
});

export const ResultRowSchema = z.object({
  candidateId: CandidateIdSchema,
  decision: DecisionSchema,
  values: z.record(z.string(), EnrichmentSchema),
  citations: z.array(CitationSchema),
});

export const RunStatusSchema = z.enum(["idle", "running", "completed", "failed"]);

export const TraceEventSchema = z.object({
  id: TraceIdSchema,
  runId: RunIdSchema,
  agent: z.enum(["schema", "prospecting", "research", "result-builder"]),
  type: z.enum([
    "agent_started",
    "thinking",
    "tool_called",
    "tool_returned",
    "answer_committed",
    "validation_passed",
    "validation_failed",
    "agent_completed",
    "error",
  ]),
  message: z.string(),
  toolName: z.enum(["thinking_tool", "search_tool", "answer_tool"]).optional(),
  toolCallId: z.string().optional(),
  input: z.unknown().optional(),
  output: z.unknown().optional(),
  candidateId: CandidateIdSchema.optional(),
  enrichmentId: EnrichmentIdSchema.optional(),
  createdAt: z.string(),
});

export const RunSchema = z.object({
  id: RunIdSchema,
  query: z.string(),
  status: RunStatusSchema,
  schema: GeneratedSchemaZod.nullable(),
  candidates: z.array(CandidateSchema),
  enrichments: z.array(EnrichmentSchema),
  results: z.array(ResultRowSchema),
  traces: z.array(TraceEventSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const SchemaAnswerSchema = z.object({ schema: GeneratedSchemaZod });
export const ProspectingAnswerSchema = z.object({
  candidates: z.array(CandidateDraftSchema).max(8),
});
export const ProspectingToolAnswerSchema = z.object({
  candidates: z.array(CandidateDraftToolInputSchema).max(8),
});
export const EnrichmentAnswerSchema = z.object({
  enrichments: z.array(EnrichmentDraftSchema).max(12),
});

export const SearchToolInputSchema = z.object({
  query: z.string().min(1).max(300),
  reason: z.string().min(1).max(280),
});

export const ThinkingToolInputSchema = z.object({
  thought: z.string().min(1).max(500).describe("Freeform public reasoning note for the UI trace."),
});

export const RunRequestSchema = z.object({
  query: z.string().min(1).max(500),
  mode: z.enum(["live", "snapshot"]).default("snapshot"),
  maxSearches: z.number().int().positive().max(4).optional(),
  maxCandidates: z.number().int().positive().max(8).optional(),
});

export const RunEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("trace"), trace: TraceEventSchema }),
  z.object({ type: z.literal("schema_committed"), schema: GeneratedSchemaZod }),
  z.object({ type: z.literal("candidates_committed"), candidates: z.array(CandidateSchema) }),
  z.object({ type: z.literal("enrichments_committed"), enrichments: z.array(EnrichmentSchema) }),
  z.object({ type: z.literal("results_committed"), results: z.array(ResultRowSchema) }),
  z.object({ type: z.literal("completed") }),
  z.object({ type: z.literal("error"), message: z.string() }),
]);

export const RunResponseSchema = z.object({
  run: RunSchema,
  events: z.array(RunEventSchema),
});

export type Candidate = z.infer<typeof CandidateSchema>;
export type CandidateDraft = z.infer<typeof CandidateDraftSchema>;
export type CandidateId = z.infer<typeof CandidateIdSchema>;
export type Citation = z.infer<typeof CitationSchema>;
export type Decision = z.infer<typeof DecisionSchema>;
export type Enrichment = z.infer<typeof EnrichmentSchema>;
export type EnrichmentDraft = z.infer<typeof EnrichmentDraftSchema>;
export type EnrichmentId = z.infer<typeof EnrichmentIdSchema>;
export type EnrichmentKey = z.infer<typeof EnrichmentKeySchema>;
export type EnrichmentSpec = z.infer<typeof EnrichmentSpecSchema>;
export type GeneratedSchema = z.infer<typeof GeneratedSchemaZod>;
export type ResultRow = z.infer<typeof ResultRowSchema>;
export type Run = z.infer<typeof RunSchema>;
export type RunEvent = z.infer<typeof RunEventSchema>;
export type RunId = z.infer<typeof RunIdSchema>;
export type RunRequest = z.infer<typeof RunRequestSchema>;
export type RunResponse = z.infer<typeof RunResponseSchema>;
export type SearchToolInput = z.infer<typeof SearchToolInputSchema>;
export type ThinkingToolInput = z.infer<typeof ThinkingToolInputSchema>;
export type TraceEvent = z.infer<typeof TraceEventSchema>;
export type TraceInput = Omit<TraceEvent, "id" | "runId" | "createdAt">;
