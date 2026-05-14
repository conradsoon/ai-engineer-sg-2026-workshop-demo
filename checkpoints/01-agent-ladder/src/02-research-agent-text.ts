import { generateText, stepCountIs, tool } from "ai";
import {
  defaultQuery,
  model,
  printRunHeader,
  printSection,
  runIfEntrypoint,
  searchTool,
  SearchToolInputSchema,
} from "./shared.js";

export async function researchTextAgent(query = defaultQuery): Promise<string> {
  printSection("2. researchTextAgent(): search_tool -> researched blob text");

  const result = await generateText({
    model: model(),
    system:
      "You are a research assistant. Call search_tool first, then answer in prose. Keep the final answer as blob text so the limitation is visible.",
    prompt: query,
    tools: {
      search_tool: tool({
        description: "Search the web and return highlighted sources.",
        strict: true,
        inputSchema: SearchToolInputSchema,
        execute: searchTool,
      }),
    },
    prepareStep: ({ stepNumber }) =>
      stepNumber === 0 ? { toolChoice: { type: "tool", toolName: "search_tool" } } : {},
    stopWhen: [stepCountIs(3)],
  });

  console.log(`\n${result.text}`);
  return result.text;
}

await runIfEntrypoint(import.meta.url, async () => {
  printRunHeader();
  await researchTextAgent();
});
