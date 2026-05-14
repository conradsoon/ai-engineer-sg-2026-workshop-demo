import express from "express";
import {
  createProductRun,
  defaultProductQuery,
  runProductResearchOnRun,
} from "./product-research.js";
import { ProductRunRequestSchema, type ProductRun } from "./product-schemas.js";
import { safeErrorMessage } from "./lib/errors.js";
import { renderHome, renderRun } from "./ui/render-product.js";

const app = express();
const runs = new Map<string, ProductRun>();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

function isHtmx(request: express.Request): boolean {
  return request.header("hx-request") === "true";
}

function parseMaxItems(value: unknown): number | undefined {
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    return undefined;
  }
  return parsed;
}

app.get("/", (_request, response) => {
  response.type("html").send(renderHome());
});

app.get("/api/config", (_request, response) => {
  response.json({ defaultQuery: defaultProductQuery, checkpoint: "02-research-agent-ux" });
});

app.post("/api/run", (request, response, next) => {
  try {
    const parsed = ProductRunRequestSchema.parse({
      query: request.body.query,
      maxItems: parseMaxItems(request.body.maxItems),
    });
    const run = createProductRun(parsed);
    runs.set(run.id, run);

    void runProductResearchOnRun(run, parsed);

    const html = renderRun(run);
    if (isHtmx(request)) {
      response.type("html").send(html);
      return;
    }
    response.json({ ...run, html });
  } catch (error) {
    next(error);
  }
});

app.get("/runs/:id/fragment", (request, response) => {
  const run = runs.get(request.params.id);
  if (!run) {
    response.status(404).type("html").send(`<section class="empty">Run not found.</section>`);
    return;
  }
  response.type("html").send(renderRun(run));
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
        .send(`<section class="empty">Run failed: ${message}</section>`);
      return;
    }
    response.status(500).json({ error: message });
  },
);

const port = Number(process.env.PORT || 3002);
app.listen(port, () => {
  console.log(`Checkpoint 2 running at http://localhost:${port}`);
});
