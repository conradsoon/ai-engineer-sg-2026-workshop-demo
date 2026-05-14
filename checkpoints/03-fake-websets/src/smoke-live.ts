import { runPipeline } from "./lib/run-pipeline.js";
import { defaultQuery } from "./lib/snapshots.js";

const response = await runPipeline({
  query: defaultQuery,
  mode: "live",
  maxCandidates: 1,
  maxSearches: 2,
});

const summary = {
  status: response.run.status,
  schema: response.run.schema?.enrichments.length ?? 0,
  candidates: response.run.candidates.length,
  enrichments: response.run.enrichments.length,
  results: response.run.results.length,
  errors: response.events.filter((event) => event.type === "error").map((event) => event.message),
};

console.log(JSON.stringify(summary, null, 2));

if (response.run.status !== "completed") {
  throw new Error("Live smoke test did not complete.");
}

if (
  !response.run.schema ||
  response.run.candidates.length === 0 ||
  response.run.results.length === 0
) {
  throw new Error("Live smoke test completed without required committed state.");
}
