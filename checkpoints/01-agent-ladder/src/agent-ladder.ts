import { exaJsSearch } from "./00-exa-js.js";
import { chatbot } from "./01-chatbot.js";
import { researchTextAgent } from "./02-research-agent-text.js";
import { researchCitationsAgent } from "./03-research-agent-citations.js";
import { printRunHeader, runIfEntrypoint } from "./shared.js";

type DemoStep = "exa-js" | "chatbot" | "research-text" | "research-citations";

function demoStep(): DemoStep {
  if (
    process.env.DEMO_STEP === "exa-js" ||
    process.env.DEMO_STEP === "chatbot" ||
    process.env.DEMO_STEP === "research-text" ||
    process.env.DEMO_STEP === "research-citations"
  ) {
    return process.env.DEMO_STEP;
  }
  return "research-citations";
}

async function main(): Promise<void> {
  // Live-coding move: change DEMO_STEP, or swap the function call below.
  const step = demoStep();
  if (step === "exa-js") {
    await exaJsSearch();
  } else if (step === "chatbot") {
    printRunHeader();
    await chatbot();
  } else if (step === "research-text") {
    printRunHeader();
    await researchTextAgent();
  } else {
    printRunHeader();
    await researchCitationsAgent();
  }
}

await runIfEntrypoint(import.meta.url, main);
