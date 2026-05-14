import { Exa } from "exa-js";
import { defaultQuery, printSection, runIfEntrypoint } from "./shared.js";

export async function exaJsSearch(query = defaultQuery): Promise<void> {
  printSection("0. exa-js: direct web search -> highlighted results");

  const apiKey = process.env.EXA_API_KEY;
  if (!apiKey) {
    throw new Error("EXA_API_KEY is required for live search.");
  }

  const exa = new Exa(apiKey);

  // 1. Search: find webpages and ask Exa for compact highlights.
  const response = await exa.search(query, {
    type: "auto",
    numResults: 5,
    contents: { highlights: true },
  });

  console.log(`query: ${query}`);
  console.log("mode: live / exa-js");
  console.log("\nHighlighted Results");
  response.results.slice(0, 5).forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.title || "Untitled result"}`);
    console.log(`   ${result.url}`);
    for (const highlight of (result.highlights || []).slice(0, 3)) {
      console.log(`   - ${highlight}`);
    }
  });
  console.log("");

  // Try these live by uncommenting one block at a time.

  // 2. Categories: search Exa's vertical indices.
  // These are custom indices Exa builds for specific entity/content types.
  // const companies = await exa.search("AI infrastructure startups in Singapore", {
  //   type: "auto",
  //   category: "company",
  //   numResults: 5,
  //   contents: { highlights: true },
  // });
  // console.log(companies.results.map((result) => result.title));

  // const people = await exa.search("AI engineers in Singapore", {
  //   type: "auto",
  //   category: "people",
  //   numResults: 5,
  //   contents: { highlights: true },
  // });
  // console.log(people.results.map((result) => result.title));

  // 3. Contents: fetch clean content from known URLs.
  // const contents = await exa.getContents(["https://docs.exa.ai"], {
  //   text: true,
  //   highlights: true,
  // });
  // console.log(JSON.stringify(contents.results[0], null, 2));

  // 4. Structured search output: ask Exa to return an object, not only links.
  // const structured = await exa.search("Who leads OpenAI?", {
  //   type: "auto",
  //   systemPrompt: "Prefer official sources.",
  //   outputSchema: {
  //     type: "object",
  //     properties: {
  //       person: { type: "string" },
  //       role: { type: "string" },
  //       source: { type: "string" },
  //     },
  //     required: ["person", "role", "source"],
  //   },
  // });
  // console.log(structured.output?.content);
}

await runIfEntrypoint(import.meta.url, async () => {
  await exaJsSearch();
});
