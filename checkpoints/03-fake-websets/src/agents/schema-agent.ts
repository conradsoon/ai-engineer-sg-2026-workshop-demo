import { generateText, hasToolCall, stepCountIs, tool } from "ai";
import {
  GeneratedSchemaZod,
  SchemaAnswerSchema,
  ThinkingToolInputSchema,
  type GeneratedSchema,
  type TraceInput,
} from "../lib/schemas.js";
import { workshopModel } from "../lib/models.js";
import { snapshotSchema } from "../lib/snapshots.js";
import { createToolCallId } from "../lib/trace.js";

const system = `You design small, typed schemas for web research agents.

You are the first agent in a three-agent pipeline:
1. You generate the schema: what to check and what table fields to fill.
2. A prospecting agent will read your schema and search the web for candidate results.
3. A research agent will read your schema and produce cited enrichments for each candidate.
4. Deterministic code will turn those enrichments into the final table.

Rules:
- Use thinking_tool once as a concise public scratchpad before calling answer_tool.
- thinking_tool.thought is freeform, but keep it UI-safe and do not include unsupported claims.
- Always return 2-4 CRITERION enrichments that decide whether a candidate belongs.
- Always return 3-5 non-CRITERION enrichments that become visible table columns.
- Do not generate search queries. Another agent owns search strategy.
- Each enrichment must have a stable snake_case key, a short label, a type, a human description, specific instructions, and type-specific data.
- Type values must be exact uppercase literals: CRITERION, TEXT, URL, NUMBER, BOOLEAN, or ENUM.
- Never use lowercase type values.
- Never use "options" as a type. Use type "ENUM" with data.options instead.
- CRITERION enrichments must include passWhen, failWhen, and unclearWhen.
- TEXT enrichments must include maxLength.
- URL enrichments must use data.allowedSchemes = ["https"].
- Keep the schema small enough for a live workshop.
- Finish only by calling answer_tool.`;

const answerShapeExample = `Example answer_tool input shape:
{
  "schema": {
    "enrichments": [
      {
        "key": "system",
        "label": "System",
        "type": "TEXT",
        "humanDescription": "Search API provider or product name.",
        "specificInstructions": "Extract the canonical system name.",
        "data": { "maxLength": 80 }
      },
      {
        "key": "website",
        "label": "Website",
        "type": "URL",
        "humanDescription": "Canonical product or docs website.",
        "specificInstructions": "Extract the https website or docs URL.",
        "data": { "allowedSchemes": ["https"] }
      },
      {
        "key": "web_search_api",
        "label": "Web search API",
        "type": "CRITERION",
        "humanDescription": "Whether the candidate exposes a web search API.",
        "specificInstructions": "Decide from cited page evidence only.",
        "data": {
          "passWhen": "The evidence describes a web search API or endpoint.",
          "failWhen": "The evidence only describes a consumer search UI.",
          "unclearWhen": "Evidence is missing or ambiguous."
        }
      },
      {
        "key": "search_surface",
        "label": "Search Surface",
        "type": "TEXT",
        "humanDescription": "Short description of the API or retrieval surface.",
        "specificInstructions": "Summarize the cited search/retrieval surface.",
        "data": { "maxLength": 180 }
      }
    ]
  }
}`;

export async function schemaAgent(args: {
  query: string;
  mode: "live" | "snapshot";
  onTrace: (input: TraceInput) => void;
}): Promise<GeneratedSchema> {
  args.onTrace({
    agent: "schema",
    type: "agent_started",
    message: "Generating the enrichment schema.",
  });

  if (args.mode === "snapshot") {
    const schema = snapshotSchema();
    const toolCallId = createToolCallId();
    args.onTrace({
      agent: "schema",
      type: "tool_called",
      toolName: "answer_tool",
      toolCallId,
      message: "answer_tool received the snapshot schema.",
      input: { schema },
    });
    args.onTrace({
      agent: "schema",
      type: "validation_passed",
      toolCallId,
      message: "Snapshot schema passed validation.",
    });
    args.onTrace({
      agent: "schema",
      type: "tool_returned",
      toolName: "answer_tool",
      toolCallId,
      message: "answer_tool returned ok.",
      output: { ok: true, enrichmentSpecs: schema.enrichments.length },
    });
    args.onTrace({
      agent: "schema",
      type: "answer_committed",
      toolName: "answer_tool",
      toolCallId,
      message: `Committed ${schema.enrichments.length} requested enrichments.`,
    });
    args.onTrace({ agent: "schema", type: "agent_completed", message: "Schema agent completed." });
    return schema;
  }

  let committed: GeneratedSchema | null = null;
  await generateText({
    model: workshopModel(),
    system,
    prompt: `User query:\n${args.query}\n\n${answerShapeExample}\n\nCreate the generated schema for this research task, then call answer_tool with { schema }.`,
    tools: {
      thinking_tool: tool({
        description: "Emit a concise freeform public reasoning note for the UI trace.",
        strict: true,
        inputSchema: ThinkingToolInputSchema,
        execute: async (input) => {
          const toolCallId = createToolCallId();
          args.onTrace({
            agent: "schema",
            type: "tool_called",
            toolName: "thinking_tool",
            toolCallId,
            message: "thinking_tool received a schema-design status note.",
            input,
          });
          args.onTrace({
            agent: "schema",
            type: "thinking",
            toolName: "thinking_tool",
            toolCallId,
            message: input.thought,
            input,
          });
          args.onTrace({
            agent: "schema",
            type: "tool_returned",
            toolName: "thinking_tool",
            toolCallId,
            message: "thinking_tool returned ok.",
            output: { ok: true },
          });
          return { ok: true };
        },
      }),
      answer_tool: tool({
        description:
          "Commit the generated schema. Every type field must use exact uppercase literals: CRITERION, TEXT, URL, NUMBER, BOOLEAN, or ENUM.",
        inputSchema: SchemaAnswerSchema,
        execute: async (input) => {
          const toolCallId = createToolCallId();
          args.onTrace({
            agent: "schema",
            type: "tool_called",
            toolName: "answer_tool",
            toolCallId,
            message: "answer_tool received a generated schema.",
            input,
          });
          const parsed = SchemaAnswerSchema.parse(input);
          committed = GeneratedSchemaZod.parse(parsed.schema);
          args.onTrace({
            agent: "schema",
            type: "validation_passed",
            toolCallId,
            message: "Schema answer passed Zod validation.",
          });
          args.onTrace({
            agent: "schema",
            type: "tool_returned",
            toolName: "answer_tool",
            toolCallId,
            message: "answer_tool returned ok.",
            output: { ok: true, enrichmentSpecs: committed.enrichments.length },
          });
          args.onTrace({
            agent: "schema",
            type: "answer_committed",
            toolName: "answer_tool",
            toolCallId,
            message: `Committed ${committed.enrichments.length} requested enrichments.`,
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

  if (!committed) {
    args.onTrace({
      agent: "schema",
      type: "validation_failed",
      message: "Schema agent did not call answer_tool.",
    });
    throw new Error("Schema agent did not call answer_tool.");
  }

  args.onTrace({ agent: "schema", type: "agent_completed", message: "Schema agent completed." });
  return committed;
}
