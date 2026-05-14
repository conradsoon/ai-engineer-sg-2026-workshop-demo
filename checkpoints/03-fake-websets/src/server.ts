import express from "express";
import { z } from "zod";
import { safeErrorMessage } from "./lib/errors.js";
import { createRateLimiter } from "./lib/rate-limit.js";
import { buildResults } from "./lib/result-builder.js";
import { createEmptyRun, runPipelineOnRun } from "./lib/run-pipeline.js";
import {
  countActiveRuns,
  createStoredRun,
  getStoredRun,
  listStoredRuns,
  updateStoredRun,
} from "./lib/run-store.js";
import { RunRequestSchema } from "./lib/schemas.js";
import {
  defaultQuery,
  snapshotCandidates,
  snapshotEnrichments,
  snapshotSchema,
} from "./lib/snapshots.js";
import { appendTrace, createToolCallId } from "./lib/trace.js";
import { renderHome, renderRecentRuns, renderRun } from "./ui/render-run.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const RunRequestBodySchema = z.object({
  query: z.unknown(),
  mode: z.unknown().optional(),
  maxCandidates: z.unknown().optional(),
  maxSearches: z.unknown().optional(),
});

function isHtmx(request: express.Request): boolean {
  return request.header("hx-request") === "true";
}

function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  if (typeof value === "number" || typeof value === "string") {
    const number = Number(value);
    if (Number.isFinite(number)) {
      return number;
    }
  }
  throw new Error("Expected numeric form value.");
}

function parseRunRequest(body: unknown) {
  const parsedBody = RunRequestBodySchema.parse(body);
  return RunRequestSchema.parse({
    query: parsedBody.query,
    mode: parsedBody.mode,
    maxCandidates: optionalNumber(parsedBody.maxCandidates),
    maxSearches: optionalNumber(parsedBody.maxSearches),
  });
}

function seedInitialRun(): void {
  const run = createEmptyRun(defaultQuery);
  run.status = "completed";
  run.schema = snapshotSchema();
  run.candidates = snapshotCandidates();
  run.enrichments = snapshotEnrichments();
  run.results = buildResults({ schema: run.schema, enrichments: run.enrichments });
  run.updatedAt = new Date().toISOString();

  const schemaToolCallId = createToolCallId();
  appendTrace(run, {
    agent: "schema",
    type: "tool_called",
    toolName: "answer_tool",
    toolCallId: schemaToolCallId,
    message: "answer_tool received the seeded schema.",
    input: { schema: run.schema },
  });
  appendTrace(run, {
    agent: "schema",
    type: "tool_returned",
    toolName: "answer_tool",
    toolCallId: schemaToolCallId,
    message: "answer_tool returned ok.",
    output: { ok: true, enrichmentSpecs: run.schema.enrichments.length },
  });
  appendTrace(run, {
    agent: "schema",
    type: "answer_committed",
    toolName: "answer_tool",
    toolCallId: schemaToolCallId,
    message: `Seeded ${run.schema.enrichments.length} schema enrichments.`,
  });

  const prospectingToolCallId = createToolCallId();
  appendTrace(run, {
    agent: "prospecting",
    type: "tool_called",
    toolName: "answer_tool",
    toolCallId: prospectingToolCallId,
    message: "answer_tool received seeded candidates.",
    input: {
      candidates: run.candidates.map((candidate) => ({
        id: candidate.id,
        title: candidate.title,
        url: candidate.url,
      })),
    },
  });
  appendTrace(run, {
    agent: "prospecting",
    type: "tool_returned",
    toolName: "answer_tool",
    toolCallId: prospectingToolCallId,
    message: "answer_tool returned ok.",
    output: { ok: true, candidates: run.candidates.length },
  });
  appendTrace(run, {
    agent: "prospecting",
    type: "answer_committed",
    toolName: "answer_tool",
    toolCallId: prospectingToolCallId,
    message: `Seeded ${run.candidates.length} candidate rows.`,
  });
  for (const candidate of run.candidates) {
    const enrichments = run.enrichments.filter(
      (enrichment) => enrichment.candidateId === candidate.id,
    );
    const researchToolCallId = createToolCallId();
    appendTrace(run, {
      agent: "research",
      type: "tool_called",
      toolName: "answer_tool",
      toolCallId: researchToolCallId,
      candidateId: candidate.id,
      message: "answer_tool received seeded enrichments.",
      input: {
        candidateId: candidate.id,
        candidateTitle: candidate.title,
        enrichments: enrichments.map((enrichment) => ({
          key: enrichment.key,
          type: enrichment.type,
          citations: enrichment.citations.length,
        })),
      },
    });
    appendTrace(run, {
      agent: "research",
      type: "tool_returned",
      toolName: "answer_tool",
      toolCallId: researchToolCallId,
      candidateId: candidate.id,
      message: "answer_tool returned ok.",
      output: { ok: true, enrichments: enrichments.length },
    });
    appendTrace(run, {
      agent: "research",
      type: "answer_committed",
      toolName: "answer_tool",
      toolCallId: researchToolCallId,
      candidateId: candidate.id,
      message: `Seeded ${enrichments.length} cited enrichments.`,
    });
  }
  appendTrace(run, {
    agent: "result-builder",
    type: "agent_completed",
    message: `Seeded ${run.results.length} result rows.`,
  });

  updateStoredRun(run, [{ type: "completed" }]);
}

seedInitialRun();

app.get("/", (_request, response) => {
  const [latest] = listStoredRuns(1);
  response.type("html").send(renderHome(latest?.run, listStoredRuns(5)));
});

app.get("/api/config", (_request, response) => {
  response.json({ defaultQuery, checkpoint: "03-fake-websets" });
});

app.post(
  "/api/run",
  createRateLimiter({ windowMs: 60_000, max: 20 }),
  async (request, response, next) => {
    try {
      const parsed = parseRunRequest(request.body);
      const runResponse = await runPipelineOnRun(createStoredRun(parsed).run, parsed);
      updateStoredRun(runResponse.run, runResponse.events);
      response.json(runResponse);
    } catch (error) {
      next(error);
    }
  },
);

app.post("/runs", createRateLimiter({ windowMs: 60_000, max: 20 }), (request, response, next) => {
  try {
    if (countActiveRuns() >= 4) {
      response
        .status(429)
        .type("html")
        .send(
          `<section id="run" class="empty">Too many active runs. Try again in a moment.</section>`,
        );
      return;
    }

    const parsed = parseRunRequest(request.body);
    const stored = createStoredRun(parsed);

    void runPipelineOnRun(stored.run, parsed)
      .then((runResponse) => updateStoredRun(runResponse.run, runResponse.events))
      .catch((error: unknown) => {
        stored.run.status = "failed";
        stored.run.updatedAt = new Date().toISOString();
        stored.events.push({
          type: "error",
          message: safeErrorMessage(error),
        });
        updateStoredRun(stored.run, stored.events);
      });

    response
      .type("html")
      .send(`${renderRun(stored.run)}${renderRecentRuns(listStoredRuns(5), stored.run.id, true)}`);
  } catch (error) {
    next(error);
  }
});

app.get("/runs", (_request, response) => {
  response.json({
    runs: listStoredRuns(5).map((stored) => ({
      id: stored.run.id,
      query: stored.run.query,
      status: stored.run.status,
      candidates: stored.run.candidates.length,
      results: stored.run.results.length,
      updatedAt: stored.run.updatedAt,
    })),
  });
});

app.get("/runs/:id", (request, response) => {
  const stored = getStoredRun(request.params.id);
  if (!stored) {
    response.status(404).json({ error: "Run not found" });
    return;
  }
  response.json(stored);
});

app.get("/runs/:id/page", (request, response) => {
  const stored = getStoredRun(request.params.id);
  if (!stored) {
    response
      .status(404)
      .type("html")
      .send(renderHome(undefined, listStoredRuns(5)));
    return;
  }
  response.type("html").send(renderHome(stored.run, listStoredRuns(5)));
});

app.get("/runs/:id/fragment", (request, response) => {
  const stored = getStoredRun(request.params.id);
  if (!stored) {
    response
      .status(404)
      .type("html")
      .send(`<section id="run" class="empty">Run not found.</section>`);
    return;
  }
  response.type("html").send(renderRun(stored.run));
});

app.use(
  (
    error: unknown,
    request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    const message = safeErrorMessage(error);
    if (isHtmx(request)) {
      response
        .status(500)
        .type("html")
        .send(`<section id="run" class="empty">Run failed: ${message}</section>`);
      return;
    }
    response.status(500).json({ error: message });
  },
);

const port = Number(process.env.PORT || 3003);
app.listen(port, () => {
  console.log(`Checkpoint 3 running at http://localhost:${port}`);
});
