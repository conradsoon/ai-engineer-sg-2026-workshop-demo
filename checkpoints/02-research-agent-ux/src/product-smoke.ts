import {
  createProductRun,
  defaultProductQuery,
  runProductResearchOnRun,
} from "./product-research.js";

const run = createProductRun({
  query: defaultProductQuery,
  maxItems: 2,
});

await runProductResearchOnRun(run, {
  query: defaultProductQuery,
  maxItems: 2,
});

if (run.status !== "completed" || !run.answer) {
  throw new Error(
    `Expected completed prospectus run. Status: ${run.status}. Error: ${run.error ?? "none"}`,
  );
}

if (run.traces.length === 0) {
  throw new Error("Expected trace events.");
}

if (run.answer.prospectus.mainProducts.length === 0) {
  throw new Error("Expected product evidence.");
}

if (run.answer.prospectus.coreTechnologies.length === 0) {
  throw new Error("Expected core technology evidence.");
}

console.log(
  `checkpoint 02 live ok: ${run.answer.prospectus.company}, ${run.traces.length} trace events`,
);
