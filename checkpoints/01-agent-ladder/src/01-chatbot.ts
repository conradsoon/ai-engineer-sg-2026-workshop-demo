import { generateText } from "ai";
import { defaultQuery, model, printRunHeader, printSection, runIfEntrypoint } from "./shared.js";

export async function chatbot(query = defaultQuery): Promise<string> {
  printSection("1. chatbot(): model call -> blob text");

  const result = await generateText({
    model: model(),
    prompt: `Answer as a short paragraph. User request: ${query}`,
  });
  console.log(result.text);
  return result.text;
}

await runIfEntrypoint(import.meta.url, async () => {
  printRunHeader();
  await chatbot();
});
