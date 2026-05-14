import { z } from "zod";

export const CitationSchema = z.object({
  url: z.string().url(),
  title: z.string().nullable(),
  quote: z.string().max(500).nullable(),
});

export const CitationToolSchema = z.object({
  url: z.string().min(1).max(1000).describe("Absolute URL."),
  title: z.string().nullable(),
  quote: z.string().max(500).nullable(),
});

export const ProductSummarySchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(600),
  url: z.string().url().nullable(),
  citations: z.array(CitationSchema).min(1).max(4),
});

export const ProductSummaryToolSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(600),
  url: z
    .string()
    .min(1)
    .max(1000)
    .nullable()
    .describe("Absolute URL, or null when no product URL is supported."),
  citations: z.array(CitationToolSchema).min(1).max(4),
});

export const AudienceSummarySchema = z.object({
  segment: z.string().min(1).max(120),
  evidence: z.string().min(1).max(600),
  citations: z.array(CitationSchema).min(1).max(4),
});

export const AudienceSummaryToolSchema = z.object({
  segment: z.string().min(1).max(120),
  evidence: z.string().min(1).max(600),
  citations: z.array(CitationToolSchema).min(1).max(4),
});

export const TechnologySummarySchema = z.object({
  name: z.string().min(1).max(120),
  evidence: z.string().min(1).max(600),
  citations: z.array(CitationSchema).min(1).max(4),
});

export const TechnologySummaryToolSchema = z.object({
  name: z.string().min(1).max(120),
  evidence: z.string().min(1).max(600),
  citations: z.array(CitationToolSchema).min(1).max(4),
});

export const NewsArticleSchema = z.object({
  title: z.string().min(1).max(180),
  url: z.string().url(),
  publisher: z.string().min(1).max(120).nullable(),
  publishedDate: z.string().min(1).max(40).nullable(),
  summary: z.string().min(1).max(600),
  citations: z.array(CitationSchema).min(1).max(4),
});

export const NewsArticleToolSchema = z.object({
  title: z.string().min(1).max(180),
  url: z.string().min(1).max(1000).describe("Absolute URL."),
  publisher: z.string().min(1).max(120).nullable(),
  publishedDate: z.string().min(1).max(40).nullable(),
  summary: z.string().min(1).max(600),
  citations: z.array(CitationToolSchema).min(1).max(4),
});

export const CompanyProspectusSchema = z.object({
  company: z.string().min(1).max(120),
  website: z.string().url(),
  summary: z.string().min(1).max(800),
  industry: z.string().min(1).max(180),
  headquarters: z.string().min(1).max(160).nullable(),
  mainProducts: z.array(ProductSummarySchema).min(1).max(5),
  coreTechnologies: z.array(TechnologySummarySchema).min(1).max(5),
  usersAndCustomers: z.array(AudienceSummarySchema).min(1).max(5),
  recentNews: z.array(NewsArticleSchema).min(1).max(5),
});

export const CompanyProspectusToolSchema = z.object({
  company: z.string().min(1).max(120),
  website: z.string().min(1).max(1000).describe("Absolute URL."),
  summary: z.string().min(1).max(800),
  industry: z.string().min(1).max(180),
  headquarters: z.string().min(1).max(160).nullable(),
  mainProducts: z.array(ProductSummaryToolSchema).min(1).max(5),
  coreTechnologies: z.array(TechnologySummaryToolSchema).min(1).max(5),
  usersAndCustomers: z.array(AudienceSummaryToolSchema).min(1).max(5),
  recentNews: z.array(NewsArticleToolSchema).min(1).max(5),
});

export const ProspectusAnswerSchema = z.object({
  prospectus: CompanyProspectusSchema,
});

export const ProspectusAnswerToolSchema = z.object({
  prospectus: CompanyProspectusToolSchema,
});

export const SearchToolInputSchema = z.object({
  query: z.string().min(1).max(300),
  reason: z.string().min(1).max(280),
});

export const ThinkingToolInputSchema = z.object({
  thought: z.string().min(1).max(500).describe("Freeform public reasoning note for the UI trace."),
});

export const SearchResultSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  highlights: z.array(z.string()),
});

export const ProductRunRequestSchema = z.object({
  query: z.string().min(1).max(500),
  maxItems: z.number().int().positive().max(5).default(3),
});

export const TraceEventSchema = z.object({
  id: z.string(),
  runId: z.string(),
  agent: z.literal("prospectus-research"),
  type: z.enum([
    "agent_started",
    "thinking",
    "tool_called",
    "tool_returned",
    "validation_passed",
    "validation_failed",
    "answer_committed",
    "agent_completed",
    "error",
  ]),
  message: z.string(),
  toolName: z.enum(["thinking_tool", "search_tool", "answer_tool"]).nullable(),
  toolCallId: z.string().nullable(),
  input: z.unknown().nullable(),
  output: z.unknown().nullable(),
  createdAt: z.string(),
});

export const ProductRunSchema = z.object({
  id: z.string(),
  query: z.string(),
  status: z.enum(["running", "completed", "failed"]),
  answer: ProspectusAnswerSchema.nullable(),
  traces: z.array(TraceEventSchema),
  error: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type AudienceSummary = z.infer<typeof AudienceSummarySchema>;
export type Citation = z.infer<typeof CitationSchema>;
export type CompanyProspectus = z.infer<typeof CompanyProspectusSchema>;
export type NewsArticle = z.infer<typeof NewsArticleSchema>;
export type ProductRun = z.infer<typeof ProductRunSchema>;
export type ProductRunRequest = z.infer<typeof ProductRunRequestSchema>;
export type ProductSummary = z.infer<typeof ProductSummarySchema>;
export type ProspectusAnswer = z.infer<typeof ProspectusAnswerSchema>;
export type SearchResult = z.infer<typeof SearchResultSchema>;
export type SearchToolInput = z.infer<typeof SearchToolInputSchema>;
export type TechnologySummary = z.infer<typeof TechnologySummarySchema>;
export type ThinkingToolInput = z.infer<typeof ThinkingToolInputSchema>;
export type TraceEvent = z.infer<typeof TraceEventSchema>;
