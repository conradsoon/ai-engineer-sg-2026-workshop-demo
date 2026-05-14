import { researchCitationsAgent } from "./03-research-agent-citations.js";

const items = await researchCitationsAgent();

if (items.length === 0) {
  throw new Error("Expected structured live items.");
}

if (items.some((item) => item.citations.length === 0)) {
  throw new Error("Expected every live item to include citations.");
}

console.log(`checkpoint 01 live ok: ${items.length} structured items`);
