import { runPipeline } from "./lib/run-pipeline.js";
import { defaultQuery } from "./lib/snapshots.js";

const response = await runPipeline({
  query: defaultQuery,
  mode: "snapshot",
  maxCandidates: 3,
  maxSearches: 2,
});

if (response.run.schema === null) {
  throw new Error("Expected schema.");
}
if (response.run.candidates.length === 0) {
  throw new Error("Expected candidates.");
}
if (response.run.enrichments.length === 0) {
  throw new Error("Expected enrichments.");
}
if (response.run.results.length === 0) {
  throw new Error("Expected results.");
}

console.log(
  `checkpoint 03 snapshot ok: ${response.run.candidates.length} candidates, ${response.run.enrichments.length} enrichments, ${response.run.results.length} results`,
);
