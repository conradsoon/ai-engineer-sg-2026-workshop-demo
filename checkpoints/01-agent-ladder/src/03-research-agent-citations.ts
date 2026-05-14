import { generateText, hasToolCall, stepCountIs, tool } from "ai";
import {
  AnswerToolInputSchema,
  defaultQuery,
  model,
  printItems,
  printRunHeader,
  printSection,
  printToolCall,
  printToolResult,
  ResearchItemSchema,
  runIfEntrypoint,
  searchTool,
  SearchToolInputSchema,
  type ResearchItem,
} from "./shared.js";

export async function researchCitationsAgent(query = defaultQuery): Promise<ResearchItem[]> {
  printSection("3. researchCitationsAgent(): search_tool -> answer_tool({ items })");

  let committedItems: ResearchItem[] | null = null;

  await generateText({
    model: model(),
    system:
      "You are a structured web research agent. Search first. Then commit a renderable list of cited items through answer_tool. Do not finish with prose.",
    prompt: `User request: ${query}\n\nReturn a list of items. Each item must have name, url, one-sentence summary, and citations.`,
    tools: {
      search_tool: tool({
        description: "Search the web and return highlighted sources.",
        strict: true,
        inputSchema: SearchToolInputSchema,
        execute: searchTool,
      }),
      answer_tool: tool({
        description: "Commit structured cited research items.",
        strict: true,
        inputSchema: AnswerToolInputSchema,
        execute: async (input) => {
          printToolCall("answer_tool", input);
          const parsed = AnswerToolInputSchema.parse(input);
          committedItems = parsed.items.map((item) => ResearchItemSchema.parse(item));
          printToolResult("answer_tool", { ok: true, items: committedItems.length });
          return { ok: true };
        },
      }),
    },
    prepareStep: ({ stepNumber }) =>
      stepNumber === 0
        ? { toolChoice: { type: "tool", toolName: "search_tool" } }
        : { toolChoice: { type: "tool", toolName: "answer_tool" } },
    stopWhen: [hasToolCall("answer_tool"), stepCountIs(4)],
  });

  if (!committedItems) {
    throw new Error("The model did not call answer_tool.");
  }

  printItems(committedItems);
  return committedItems;
}

await runIfEntrypoint(import.meta.url, async () => {
  printRunHeader();
  await researchCitationsAgent();
});
