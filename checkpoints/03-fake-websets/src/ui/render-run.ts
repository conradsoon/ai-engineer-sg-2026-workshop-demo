import type {
  Candidate,
  Enrichment,
  GeneratedSchema,
  Run,
  RunResponse,
  TraceEvent,
} from "../lib/schemas.js";
import { defaultQuery } from "../lib/snapshots.js";
import { renderCitationDrawer } from "./citation-drawer.js";
import { renderDingScript } from "./ding.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function prettyJson(value: unknown): string {
  return escapeHtml(JSON.stringify(value, null, 2) ?? String(value));
}

function valueText(enrichment: Enrichment | undefined): string {
  if (!enrichment) {
    return "";
  }
  if (enrichment.data.type === "CRITERION") {
    return enrichment.data.decision;
  }
  const value = enrichment.data.value;
  return value === null ? "" : String(value);
}

function renderEmptyState(message: string): string {
  return `<div class="empty-state">${escapeHtml(message)}</div>`;
}

function tracePanel(title: string, traces: TraceEvent[], collapsed: boolean): string {
  const visibleTraces = traces.filter(shouldShowTrace);
  if (visibleTraces.length === 0) {
    return renderEmptyState("No trace events yet.");
  }
  const lines = visibleTraces.map((trace) => renderTraceEvent(trace, traces)).join("");
  const traceKey = escapeHtml(title);
  if (!collapsed) {
    return `<div class="trace" data-trace-container data-trace-key="${traceKey}"><div class="trace-title">${escapeHtml(title)}</div>${lines}<span data-trace-tail></span></div>`;
  }
  return `<details class="trace-details">
    <summary>${escapeHtml(title)} (${visibleTraces.length})</summary>
    <div class="trace" data-trace-container data-trace-key="${traceKey}">${lines}<span data-trace-tail></span></div>
  </details>`;
}

function traceKind(trace: TraceEvent): string {
  if (trace.type === "agent_started") {
    return "responding";
  }
  if (trace.type === "thinking") {
    return "thinking";
  }
  if (trace.type === "answer_committed") {
    return "commit";
  }
  return trace.type.replaceAll("_", " ");
}

function traceTerminalEvent(trace: TraceEvent, traces: TraceEvent[]): TraceEvent | undefined {
  if (!trace.toolCallId) {
    return undefined;
  }
  return traces.find(
    (candidate) =>
      candidate.toolCallId === trace.toolCallId &&
      (candidate.type === "tool_returned" ||
        candidate.type === "validation_failed" ||
        candidate.type === "error"),
  );
}

function traceVisualState(
  trace: TraceEvent,
  traces: TraceEvent[],
): "running" | "done" | "failed" | "thinking" | "responding" {
  if (trace.type === "tool_called") {
    const terminal = traceTerminalEvent(trace, traces);
    if (!terminal) {
      return "running";
    }
    return terminal.type === "tool_returned" ? "done" : "failed";
  }
  if (trace.type === "agent_started") {
    return "responding";
  }
  if (trace.type === "validation_failed" || trace.type === "error") {
    return "failed";
  }
  if (
    trace.type === "validation_passed" ||
    trace.type === "answer_committed" ||
    trace.type === "agent_completed"
  ) {
    return "done";
  }
  return trace.type === "thinking" ? "thinking" : "responding";
}

function renderTraceJson(
  label: string,
  value: unknown,
  collapsible: boolean,
  defaultOpen: boolean,
): string {
  if (collapsible) {
    return `<details class="trace-json trace-response"${defaultOpen ? " open" : ""}>
      <summary>${escapeHtml(label)}</summary>
      <pre>${prettyJson(value)}</pre>
    </details>`;
  }
  return `<div class="trace-json">
    <div class="trace-json-label">${escapeHtml(label)}</div>
    <pre>${prettyJson(value)}</pre>
  </div>`;
}

function shouldShowTrace(trace: TraceEvent): boolean {
  return trace.toolName !== "thinking_tool" || trace.type === "thinking";
}

function renderTraceEvent(trace: TraceEvent, traces: TraceEvent[]): string {
  const state = traceVisualState(trace, traces);
  const candidate = trace.candidateId
    ? `<span class="trace-candidate">${escapeHtml(trace.candidateId)}</span>`
    : "";
  const tool = trace.toolName ? `<strong>${escapeHtml(trace.toolName)}</strong>` : "";

  if (trace.type === "thinking") {
    return `<div class="trace-event thought thinking">
      <div class="trace-line">
        <span class="trace-status" aria-hidden="true"></span>
        <span class="trace-kind">thinking</span>
        ${tool}
        ${candidate}
      </div>
      <div class="trace-message">${escapeHtml(trace.message)}</div>
    </div>`;
  }

  if (trace.type === "tool_returned") {
    return "";
  }

  if (trace.type === "tool_called") {
    const terminal = traceTerminalEvent(trace, traces);
    const waiting = state === "running" ? `<div class="trace-wait">tool call in flight</div>` : "";
    const returned =
      terminal?.type === "tool_returned"
        ? `<div class="trace-return">
            <div class="trace-return-label">tool returned</div>
            <div class="trace-message">${escapeHtml(terminal.message)}</div>
            ${terminal.output !== undefined ? renderTraceJson("tool response", terminal.output, true, trace.toolName === "search_tool") : ""}
          </div>`
        : "";
    const failed =
      terminal && terminal.type !== "tool_returned"
        ? `<div class="trace-return failed">
            <div class="trace-return-label">tool failed</div>
            <div class="trace-message">${escapeHtml(terminal.message)}</div>
          </div>`
        : "";
    return `<div class="trace-event tool-call ${state}">
      <div class="trace-line">
        <span class="trace-status" aria-hidden="true"></span>
        <span class="trace-kind">tool call</span>
        ${tool}
        ${candidate}
      </div>
      <div class="trace-message">${escapeHtml(trace.message)}</div>
      ${trace.input !== undefined ? renderTraceJson("params", trace.input, false, false) : ""}
      ${waiting}
      ${returned}
      ${failed}
    </div>`;
  }

  return `<div class="trace-event thought ${state}">
    <div class="trace-line">
      <span class="trace-status" aria-hidden="true"></span>
      <span class="trace-kind">${escapeHtml(traceKind(trace))}</span>
      ${candidate}
    </div>
    <div class="trace-message">${escapeHtml(trace.message)}</div>
    ${trace.input !== undefined ? renderTraceJson("input", trace.input, false, false) : ""}
    ${trace.output !== undefined ? renderTraceJson("output", trace.output, true, false) : ""}
  </div>`;
}

type UiState = "waiting" | "running" | "done" | "failed";

function renderStateBadge(state: UiState): string {
  return `<span class="state-badge ${state}">
    <span class="state-icon" aria-hidden="true"></span>
    <span>${escapeHtml(state.toUpperCase())}</span>
  </span>`;
}

function stageShell(args: {
  index: number;
  title: string;
  state: UiState;
  receipt: string;
  body: string;
}): string {
  return `<section class="stage ${args.state}">
    <div class="stage-head">
      <span class="stage-index">${args.index}</span>
      <div>
        <h2>${escapeHtml(args.title)}</h2>
        <p>${escapeHtml(args.receipt)}</p>
      </div>
      ${renderStateBadge(args.state)}
    </div>
    ${args.body}
  </section>`;
}

function renderSchemaJson(schema: GeneratedSchema): string {
  return `<div class="artifact">
    <div class="artifact-head">Schema JSON</div>
    <pre>${prettyJson(schema)}</pre>
  </div>`;
}

function renderEnrichmentPlan(schema: GeneratedSchema): string {
  const rows = schema.enrichments
    .map(
      (spec) => `<tr>
        <td><code>${escapeHtml(spec.key)}</code></td>
        <td><span class="type ${spec.type === "CRITERION" ? "criterion" : ""}">${escapeHtml(spec.type)}</span></td>
        <td>${escapeHtml(spec.label)}</td>
        <td>${escapeHtml(spec.humanDescription)}</td>
      </tr>`,
    )
    .join("");
  return `<div class="artifact">
    <div class="artifact-head">Enrichment Plan</div>
    <table class="compact"><thead><tr><th>Key</th><th>Type</th><th>Label</th><th>Description</th></tr></thead><tbody>${rows}</tbody></table>
  </div>`;
}

function renderSchemaStage(run: Run): string {
  const traces = run.traces.filter((trace) => trace.agent === "schema");
  if (!run.schema) {
    return stageShell({
      index: 1,
      title: "Schema Agent",
      state: run.status === "failed" ? "failed" : "running",
      receipt: "Turning the query into a typed table contract.",
      body: tracePanel("schema trace", traces, false),
    });
  }
  return stageShell({
    index: 1,
    title: "Schema Agent",
    state: "done",
    receipt: `Committed ${run.schema.enrichments.length} enrichment specs.`,
    body: `<div class="split">${renderSchemaJson(run.schema)}${renderEnrichmentPlan(run.schema)}</div>${tracePanel("schema trace", traces, true)}`,
  });
}

function candidateUrl(candidate: Candidate): string {
  return `<a href="${escapeHtml(candidate.url)}">${escapeHtml(candidate.url)}</a>`;
}

function renderCandidateHighlights(candidate: Candidate): string {
  return `<details class="row-details">
    <summary>${candidate.highlights.length} highlights</summary>
    ${candidate.highlights.map((highlight) => `<blockquote>${escapeHtml(highlight)}</blockquote>`).join("")}
  </details>`;
}

function renderCandidateTable(candidates: Candidate[]): string {
  const rows = candidates
    .map(
      (candidate) => `<tr>
        <td><strong>${escapeHtml(candidate.title)}</strong><small>${escapeHtml(candidate.id)}</small></td>
        <td>${candidateUrl(candidate)}</td>
        <td>${escapeHtml(candidate.sourceReason)}</td>
        <td>${renderCandidateHighlights(candidate)}</td>
      </tr>`,
    )
    .join("");
  return `<div class="artifact">
    <div class="artifact-head">Candidate Table</div>
    <table class="compact"><thead><tr><th>Candidate</th><th>URL</th><th>Why Found</th><th>Evidence</th></tr></thead><tbody>${rows}</tbody></table>
  </div>`;
}

function renderProspectingStage(run: Run): string {
  const traces = run.traces.filter((trace) => trace.agent === "prospecting");
  if (run.candidates.length === 0) {
    return stageShell({
      index: 2,
      title: "Prospecting Agent",
      state: run.status === "failed" ? "failed" : run.schema ? "running" : "waiting",
      receipt: "Searching Exa for candidate rows.",
      body: tracePanel("prospecting trace", traces, false),
    });
  }
  return stageShell({
    index: 2,
    title: "Prospecting Agent",
    state: "done",
    receipt: `Found ${run.candidates.length} candidates from highlighted Exa results.`,
    body: `${tracePanel("prospecting trace", traces, false)}${renderCandidateTable(run.candidates)}`,
  });
}

function candidateEnrichments(run: Run, candidate: Candidate): Enrichment[] {
  return run.enrichments.filter((enrichment) => enrichment.candidateId === candidate.id);
}

function candidateResult(run: Run, candidate: Candidate) {
  return run.results.find((result) => result.candidateId === candidate.id);
}

function candidateHasFailure(run: Run, candidate: Candidate): boolean {
  return run.traces.some(
    (trace) =>
      trace.agent === "research" &&
      trace.candidateId === candidate.id &&
      (trace.type === "validation_failed" || trace.type === "error"),
  );
}

function candidateUiState(run: Run, candidate: Candidate): UiState {
  if (candidateResult(run, candidate)) {
    return "done";
  }
  if (candidateHasFailure(run, candidate)) {
    return "failed";
  }
  if (candidateEnrichments(run, candidate).length > 0) {
    return "running";
  }
  return "waiting";
}

function citationCount(enrichments: Enrichment[]): number {
  return enrichments.reduce((count, enrichment) => count + enrichment.citations.length, 0);
}

function renderEnrichmentCitations(enrichment: Enrichment): string {
  if (enrichment.citations.length === 0) {
    return `<span class="muted">No citations</span>`;
  }
  return `<div class="citation-list">${enrichment.citations
    .map(
      (citation) => `<div>
        <a href="${escapeHtml(citation.url)}">${escapeHtml(citation.title || citation.url)}</a>
        ${citation.quote ? `<small>${escapeHtml(citation.quote)}</small>` : ""}
      </div>`,
    )
    .join("")}</div>`;
}

function renderEnrichmentTable(enrichments: Enrichment[]): string {
  if (enrichments.length === 0) {
    return renderEmptyState("No enrichments committed yet.");
  }
  const rows = enrichments
    .map(
      (enrichment) => `<tr>
        <td>
          <strong>${escapeHtml(enrichment.label)}</strong>
          <small><code>${escapeHtml(enrichment.key)}</code> / ${escapeHtml(enrichment.type)}</small>
        </td>
        <td>${escapeHtml(valueText(enrichment))}</td>
        <td>${escapeHtml(enrichment.confidence)}</td>
        <td>${renderEnrichmentCitations(enrichment)}</td>
      </tr>`,
    )
    .join("");
  return `<table class="compact enrichment-table">
    <thead><tr><th>Enrichment</th><th>Value</th><th>Confidence</th><th>Citations</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderResearchReceipt(run: Run, candidate: Candidate): string {
  const enrichments = candidateEnrichments(run, candidate);
  const result = candidateResult(run, candidate);
  const traces = run.traces.filter(
    (trace) => trace.agent === "research" && trace.candidateId === candidate.id,
  );
  const state = candidateUiState(run, candidate);
  const decision = result?.decision ?? (state === "failed" ? "FAILED" : "PENDING");
  return `<article class="candidate-receipt ${state}">
    <div>
      <strong>${escapeHtml(candidate.title)}</strong>
      <small>${escapeHtml(candidate.id)}</small>
    </div>
    ${renderStateBadge(state)}
    <span>${enrichments.length} enrichments</span>
    <span>${citationCount(enrichments)} citations</span>
    <span class="pill ${decision}">${escapeHtml(decision)}</span>
    ${tracePanel(`${candidate.title} trace`, traces, state === "done")}
    <div class="enrichment-wrap">${renderEnrichmentTable(enrichments)}</div>
  </article>`;
}

function renderResearchStage(run: Run): string {
  if (run.candidates.length === 0) {
    return stageShell({
      index: 3,
      title: "Research Agent",
      state: "waiting",
      receipt: "Waiting for prospecting to commit candidates.",
      body: renderEmptyState("Research starts after candidate rows exist."),
    });
  }
  const receipts = run.candidates
    .map((candidate) => renderResearchReceipt(run, candidate))
    .join("");
  const doneCount = run.candidates.filter((candidate) => candidateResult(run, candidate)).length;
  const failedCount = run.candidates.filter(
    (candidate) => candidateUiState(run, candidate) === "failed",
  ).length;
  const settledCount = doneCount + failedCount;
  const state: UiState =
    settledCount === run.candidates.length ? (doneCount === 0 ? "failed" : "done") : "running";
  const receipt =
    failedCount > 0
      ? `${doneCount}/${run.candidates.length} candidates committed cited enrichments; ${failedCount} failed validation.`
      : `${doneCount}/${run.candidates.length} candidates have committed cited enrichments.`;
  return stageShell({
    index: 3,
    title: "Research Agent",
    state,
    receipt,
    body: `<div class="receipts">${receipts}</div>`,
  });
}

function renderResults(run: Run): string {
  if (!run.schema || run.results.length === 0) {
    return renderEmptyState("The deterministic result builder has not committed rows yet.");
  }
  const visibleSpecs = run.schema.enrichments.filter((spec) => spec.type !== "CRITERION");
  const headers = visibleSpecs.map((spec) => `<th>${escapeHtml(spec.label)}</th>`).join("");
  const rows = run.results
    .map(
      (row) => `<tr>
      ${visibleSpecs.map((spec) => `<td>${escapeHtml(valueText(row.values[spec.key]))}</td>`).join("")}
      <td><span class="pill ${row.decision}">${row.decision}</span></td>
      <td><button class="linklike" type="button" onclick="document.getElementById('citations').scrollIntoView()">View ${row.citations.length}</button></td>
    </tr>`,
    )
    .join("");

  return `<table><thead><tr>${headers}<th>Decision</th><th>Citations</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderFinalStage(run: Run): string {
  const state: UiState =
    run.results.length > 0 ? "done" : run.status === "failed" ? "failed" : "waiting";
  return stageShell({
    index: 4,
    title: "Final Table",
    state,
    receipt:
      run.results.length > 0
        ? `Committed ${run.results.length} final rows.`
        : "Waiting for the result builder.",
    body: renderResults(run),
  });
}

function renderErrors(run: Run): string {
  const errors = run.traces.filter((trace) => trace.type === "error");
  if (errors.length === 0) {
    return "";
  }
  return `<section class="error"><h2>Errors</h2>${tracePanel("error trace", errors, false)}</section>`;
}

function pollingAttributes(run: Run): string {
  if (run.status !== "running") {
    return "";
  }
  return `hx-get="/runs/${run.id}/fragment" hx-trigger="every 250ms" hx-swap="outerHTML show:none"`;
}

export function renderRecentRuns(
  storedRuns: { run: Run }[],
  activeRunId?: string,
  oob = false,
): string {
  const runs = storedRuns.slice(0, 5);
  const attrs = oob ? ` hx-swap-oob="true"` : "";
  if (runs.length === 0) {
    return `<aside id="recent-runs" class="recent"${attrs}><h2>Recent Runs</h2><p class="muted">No runs yet.</p></aside>`;
  }
  return `<aside id="recent-runs" class="recent"${attrs}><h2>Recent Runs</h2>${runs
    .map(({ run }) => {
      const active = run.id === activeRunId ? " active" : "";
      return `<a class="recent-run${active}" href="/runs/${escapeHtml(run.id)}/page">
        <strong>${escapeHtml(run.status.toUpperCase())}</strong>
        <span>${escapeHtml(run.query)}</span>
        <small>${run.results.length} rows / ${run.candidates.length} candidates</small>
      </a>`;
    })
    .join("")}</aside>`;
}

export function renderHome(run?: Run, recentRuns: { run: Run }[] = []): string {
  const runMarkup = run
    ? renderRun(run)
    : `<div id="run" class="empty">Run output appears here.</div>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Checkpoint 3 - General Research Agent w/ Structured Outputs</title>
  <script src="https://unpkg.com/htmx.org@2.0.7"></script>
  <style>${styles()}</style>
</head>
<body>
<main>
  <header>
    <div>
      <p class="eyebrow">Checkpoint 3</p>
      <h1>General Research Agent w/ Structured Outputs</h1>
      <p>Generated schema, candidates, enrichments, traces, citations, and final table.</p>
      <p class="product-link">Want the production-ready version for prospecting flows? <a href="https://websets.exa.ai/">Try Websets</a>.</p>
    </div>
    <span class="model">gpt-4.1 + Exa highlights</span>
  </header>
  <form class="bar" hx-post="/runs" hx-target="#run" hx-swap="outerHTML show:none">
    <input name="query" value="${escapeHtml(defaultQuery)}" />
    <select name="mode"><option value="live" selected>live</option><option value="snapshot">snapshot</option></select>
    <select name="maxCandidates"><option value="3" selected>3 candidates</option><option value="6">6 candidates</option></select>
    <button><span class="button-spinner" aria-hidden="true"></span><span>Run</span></button>
  </form>
  ${renderRecentRuns(recentRuns, run?.id)}
  ${runMarkup}
</main>
<script>
  let traceScrollState = new Map();

  function snapshotTraceScroll() {
    const run = document.getElementById("run");
    if (!run) {
      traceScrollState = new Map();
      return;
    }
    traceScrollState = new Map(
      Array.from(run.querySelectorAll("[data-trace-container]")).map((trace, index) => {
        const key = trace.getAttribute("data-trace-key") || String(index);
        const distanceFromBottom = trace.scrollHeight - trace.scrollTop - trace.clientHeight;
        return [key, {
          scrollTop: trace.scrollTop,
          wasAtBottom: distanceFromBottom < 24,
        }];
      }),
    );
  }

  function restoreTraceScroll(root = document) {
    const run = root.querySelector?.("#run") || document.getElementById("run");
    if (!run) {
      return;
    }
    Array.from(run.querySelectorAll("[data-trace-container]")).forEach((trace, index) => {
      const key = trace.getAttribute("data-trace-key") || String(index);
      const saved = traceScrollState.get(key);
      if (!saved) {
        return;
      }
      trace.scrollTop = saved.wasAtBottom ? trace.scrollHeight : saved.scrollTop;
    });
  }

  document.body.addEventListener("htmx:beforeSwap", (event) => {
    if (event.target?.id === "run") {
      snapshotTraceScroll();
    }
  });

  document.body.addEventListener("htmx:afterSwap", (event) => {
    if (event.target?.id === "run") {
      requestAnimationFrame(() => restoreTraceScroll(event.target));
    }
  });
</script>
</body>
</html>`;
}

export function renderRun(run: Run): string {
  const completed = run.status === "completed";
  return `<section id="run" class="run" data-run-status="${escapeHtml(run.status)}" ${pollingAttributes(run)}>
    <div class="status">
      <strong>${escapeHtml(run.status.toUpperCase())}</strong>
      <span>${escapeHtml(run.id)}</span>
    </div>
    ${renderSchemaStage(run)}
    ${renderProspectingStage(run)}
    ${renderResearchStage(run)}
    ${renderFinalStage(run)}
    ${renderErrors(run)}
    <section id="citations">${renderCitationDrawer(run)}</section>
    ${renderDingScript(completed)}
  </section>`;
}

export function renderRunResponse(response: RunResponse): string {
  return renderRun(response.run);
}

function styles(): string {
  return `
    body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, sans-serif; background: #f5f5f0; color: #20201d; }
    main { max-width: 1280px; margin: 0 auto; padding: 32px 20px 56px; }
    header { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
    h1 { margin: 0; font-size: 34px; letter-spacing: 0; }
    h2 { margin: 0; font-size: 16px; }
    .eyebrow { margin: 0 0 4px; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #68685d; font-weight: 700; }
    .product-link { margin: 8px 0 0; color: #5d5d54; font-size: 14px; }
    .product-link a { color: #224f7a; font-weight: 800; }
    .model { border: 1px solid #cfcfc4; border-radius: 999px; padding: 8px 11px; background: #fbfbf7; color: #4d4d45; font-size: 13px; }
    .bar { display: grid; grid-template-columns: 1fr auto auto auto; gap: 8px; margin: 22px 0; }
    input, select, button { padding: 12px; border: 1px solid #b9b9ad; border-radius: 6px; font-size: 15px; }
    button { background: #20201d; color: white; border-color: #20201d; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
    .button-spinner { display: none; width: 13px; height: 13px; border: 2px solid rgba(255,255,255,.48); border-top-color: white; border-radius: 999px; animation: spin .72s linear infinite; }
    .bar.htmx-request .button-spinner, button.htmx-request .button-spinner { display: inline-block; }
    .linklike { background: transparent; color: #224f7a; border: 0; padding: 0; text-decoration: underline; cursor: pointer; }
    .empty, section, aside { background: white; border: 1px solid #d9d9ce; border-radius: 8px; padding: 16px; }
    .run { box-shadow: 0 14px 34px rgba(32, 32, 29, .07); }
    .status { padding: 4px 0 12px; color: #55554d; }
    .status span { float: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .recent { margin: 0 0 14px; padding: 14px; }
    .recent h2 { margin-bottom: 10px; }
    .recent-run { display: grid; grid-template-columns: 98px 1fr auto; align-items: center; gap: 12px; padding: 10px 12px; border-top: 1px solid #e6e6dd; color: inherit; text-decoration: none; }
    .recent-run:first-of-type { border-top: 0; }
    .recent-run.active { background: #f7f7f2; border-radius: 6px; }
    .recent-run strong { font-size: 12px; color: #4f4f46; }
    .recent-run span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .recent-run small { color: #66665c; }
    .stage { margin: 14px 0; padding: 0; overflow: hidden; }
    .stage-head { display: grid; grid-template-columns: auto 1fr auto; gap: 12px; align-items: center; padding: 14px 16px; border-bottom: 1px solid #e6e6dd; background: #fbfbf7; }
    .stage-head p { margin: 3px 0 0; color: #626258; }
    .empty-state { margin: 0; padding: 16px; color: #77776c; font-size: 14px; line-height: 1.45; background: #fff; }
    .stage-index { width: 28px; height: 28px; display: inline-grid; place-items: center; border-radius: 999px; background: #20201d; color: white; font-weight: 800; }
    .stage.done .stage-index { background: #2f6f3e; }
    .stage.running .stage-index { background: #7b5a00; }
    .stage.failed .stage-index { background: #8a2d1a; }
    .state-badge { display: inline-flex; align-items: center; gap: 7px; width: max-content; border: 1px solid #d0d0c5; border-radius: 999px; padding: 5px 9px; color: #55554d; background: #fff; font-size: 12px; font-weight: 800; }
    .state-icon { width: 10px; height: 10px; border-radius: 999px; background: #aaa99d; }
    .state-badge.running .state-icon { width: 12px; height: 12px; border: 2px solid #d7bc6d; border-top-color: #7b5a00; background: transparent; animation: spin .72s linear infinite; }
    .state-badge.done .state-icon { background: #2f6f3e; box-shadow: inset 0 0 0 2px #d9f0d2; }
    .state-badge.failed .state-icon { background: #8a2d1a; box-shadow: inset 0 0 0 2px #f5d0c8; }
    .state-badge.waiting .state-icon { background: #aaa99d; opacity: .72; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .split { display: grid; grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr); gap: 12px; padding: 16px; }
    .artifact { border: 1px solid #e0e0d6; border-radius: 8px; background: #fff; overflow: hidden; }
    .artifact-head { padding: 10px 12px; border-bottom: 1px solid #e6e6dd; color: #55554d; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; }
    pre { margin: 0; max-height: 430px; overflow: auto; padding: 13px; background: #20201d; color: #f7f7f2; font: 12px ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; background: white; }
    th, td { padding: 11px; border-bottom: 1px solid #e6e6dd; text-align: left; vertical-align: top; }
    th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #5a5a50; }
    td small { display: block; margin-top: 4px; color: #77776c; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
    .compact td { font-size: 14px; }
    .type { display: inline-block; border: 1px solid #d0d0c5; border-radius: 999px; padding: 3px 7px; font-size: 11px; font-weight: 800; color: #5a5a50; background: #f7f7f2; }
    .type.criterion { background: #e9f1e6; color: #2f6f3e; }
    .trace, .trace-details { margin: 0 16px 16px; }
    .trace { background: #20201d; color: #f7f7f2; padding: 12px; border-radius: 6px; font: 13px ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.55; max-height: min(68vh, 720px); overflow: auto; }
    .trace-title { color: #b7e4c7; margin-bottom: 6px; font-weight: 800; }
    .trace-details summary { cursor: pointer; color: #4d4d45; font-weight: 700; margin: 10px 0; }
    .trace-event { border: 1px solid rgba(247,247,242,.12); border-radius: 7px; padding: 10px; margin: 8px 0; background: rgba(255,255,255,.035); }
    .trace-event.tool-call, .trace-event.tool-returned { background: rgba(183,228,199,.06); border-color: rgba(183,228,199,.22); }
    .trace-event.failed { background: rgba(245,208,200,.08); border-color: rgba(245,208,200,.32); }
    .trace-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .trace-status { width: 10px; height: 10px; border-radius: 999px; background: #aaa99d; display: inline-grid; place-items: center; flex: 0 0 auto; }
    .trace-event.running .trace-status { width: 12px; height: 12px; border: 2px solid #d7bc6d; border-top-color: #f7f7f2; background: transparent; animation: spin .72s linear infinite; }
    .trace-event.done .trace-status { width: 14px; height: 14px; background: #d9f0d2; color: #165b25; font-size: 10px; font-weight: 900; }
    .trace-event.done .trace-status::after { content: "✓"; }
    .trace-event.failed .trace-status { background: #e38b78; box-shadow: inset 0 0 0 2px #f5d0c8; }
    .trace-event.responding .trace-status { background: #a9b8c8; }
    .trace-event.thinking .trace-status { background: #d7bc6d; }
    .trace-kind { color: #b7e4c7; text-transform: uppercase; font-size: 11px; font-weight: 800; letter-spacing: .05em; }
    .trace-candidate { color: #c9d7ff; }
    .trace-message { margin: 5px 0 0 20px; color: #ededdf; }
    .trace-wait { margin: 8px 0 0 20px; color: #d7bc6d; }
    .trace-return { margin: 10px 0 0 20px; border-top: 1px solid rgba(247,247,242,.12); padding-top: 9px; }
    .trace-return.failed { color: #f5d0c8; }
    .trace-return-label { color: #b7e4c7; text-transform: uppercase; font-size: 11px; font-weight: 800; letter-spacing: .05em; }
    .trace-json { margin: 9px 0 0 20px; border: 1px solid rgba(247,247,242,.13); border-radius: 6px; overflow: hidden; background: rgba(0,0,0,.18); }
    .trace-json-label, .trace-json summary { color: #d7bc6d; padding: 7px 9px; border-bottom: 1px solid rgba(247,247,242,.1); font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; cursor: pointer; }
    .trace-json pre { max-height: 260px; padding: 10px; background: transparent; font-size: 12px; }
    .row-details summary { cursor: pointer; color: #224f7a; }
    blockquote { margin: 8px 0 0; color: #555; border-left: 3px solid #c7c7bc; padding-left: 10px; }
    .receipts { display: grid; gap: 10px; padding: 16px; }
    .candidate-receipt { border: 1px solid #e0e0d6; border-radius: 8px; padding: 12px; display: grid; grid-template-columns: minmax(210px, 1fr) auto auto auto auto; gap: 12px; align-items: start; background: #fff; }
    .candidate-receipt.running { border-color: #d7bc6d; background: #fffdf5; }
    .candidate-receipt.failed { border-color: #e2b4aa; background: #fff8f5; }
    .candidate-receipt small { display: block; color: #77776c; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; margin-top: 4px; }
    .candidate-receipt .trace-details { grid-column: 1 / -1; margin: 0; }
    .enrichment-wrap { grid-column: 1 / -1; overflow: auto; border: 1px solid #ecece4; border-radius: 8px; }
    .enrichment-table td:nth-child(2) { min-width: 120px; }
    .citation-list { display: grid; gap: 8px; }
    .citation-list small { margin-top: 3px; white-space: normal; line-height: 1.35; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
    .pill { display: inline-block; min-width: 76px; text-align: center; border-radius: 999px; padding: 4px 8px; font-weight: 800; font-size: 12px; }
    .YES { background: #d9f0d2; color: #165b25; }
    .NO { background: #f5d0c8; color: #7c2414; }
    .UNCLEAR { background: #eee0b8; color: #6b4d00; }
    .PENDING { background: #e6e6dd; color: #55554d; }
    .FAILED { background: #f5d0c8; color: #7c2414; }
    .muted { color: #77776c; }
    .drawer { background: #fbfbf7; }
    .citation { border-top: 1px solid #e2e2d8; padding: 10px 0; }
    .error { border-color: #e2b4aa; background: #fff8f5; }
    @media (max-width: 980px) {
      header, .bar, .split, .candidate-receipt, .recent-run { display: grid; grid-template-columns: 1fr; }
      .status span { float: none; display: block; margin-top: 6px; }
    }
  `;
}
