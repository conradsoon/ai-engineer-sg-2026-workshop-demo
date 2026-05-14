import { defaultProductQuery } from "../product-research.js";
import type {
  AudienceSummary,
  Citation,
  NewsArticle,
  ProductRun,
  ProductSummary,
  ProspectusAnswer,
  TechnologySummary,
  TraceEvent,
} from "../product-schemas.js";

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

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

type CompletedRun = ProductRun & { answer: ProspectusAnswer };

function hasAnswer(run: ProductRun): run is CompletedRun {
  return run.answer !== null;
}

function renderTraceJson(
  label: string,
  value: unknown,
  collapsible: boolean,
  defaultOpen: boolean,
): string {
  if (value === null) {
    return "";
  }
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

function shouldShowTrace(trace: TraceEvent): boolean {
  return trace.toolName !== "thinking_tool" || trace.type === "thinking";
}

function renderTraceEvent(trace: TraceEvent, traces: TraceEvent[]): string {
  const state = traceVisualState(trace, traces);
  const tool = trace.toolName ? `<strong>${escapeHtml(trace.toolName)}</strong>` : "";

  if (trace.type === "thinking") {
    return `<div class="trace-event thought thinking">
      <div class="trace-line">
        <span class="trace-status" aria-hidden="true"></span>
        <span class="trace-kind">thinking</span>
        ${tool}
      </div>
      <div class="trace-message">${escapeHtml(trace.message)}</div>
    </div>`;
  }

  if (trace.type === "tool_returned") {
    return `<div class="trace-event tool-returned done">
      <div class="trace-line">
        <span class="trace-status" aria-hidden="true"></span>
        <span class="trace-kind">tool returned</span>
        ${tool}
      </div>
      <div class="trace-message">${escapeHtml(trace.message)}</div>
      ${renderTraceJson("tool response", trace.output, true, trace.toolName === "search_tool")}
    </div>`;
  }

  if (trace.type === "tool_called") {
    const waiting = state === "running" ? `<div class="trace-wait">tool call in flight</div>` : "";
    return `<div class="trace-event tool-call ${state}">
      <div class="trace-line">
        <span class="trace-status" aria-hidden="true"></span>
        <span class="trace-kind">tool call</span>
        ${tool}
      </div>
      <div class="trace-message">${escapeHtml(trace.message)}</div>
      ${renderTraceJson("params", trace.input, false, false)}
      ${waiting}
    </div>`;
  }

  return `<div class="trace-event thought ${state}">
    <div class="trace-line">
      <span class="trace-status" aria-hidden="true"></span>
      <span class="trace-kind">${escapeHtml(traceKind(trace))}</span>
    </div>
    <div class="trace-message">${escapeHtml(trace.message)}</div>
  </div>`;
}

function renderTrace(run: ProductRun): string {
  const visibleTraces = run.traces.filter(shouldShowTrace);
  const events =
    visibleTraces.length > 0
      ? visibleTraces.map((trace) => renderTraceEvent(trace, run.traces)).join("")
      : `<div class="trace-event thought responding">
          <div class="trace-line"><span class="trace-status" aria-hidden="true"></span><span class="trace-kind">queued</span></div>
          <div class="trace-message">Waiting for the research agent to start.</div>
        </div>`;
  return `<section class="panel">
    <div class="panel-head">
      <div>
        <h2>Agent Trace</h2>
        <p>Tool calls show what the agent observed before committing the prospectus.</p>
      </div>
      <code>${countLabel(visibleTraces.length, "event", "events")}</code>
    </div>
    <div class="trace" data-trace-container>${events}<span data-trace-tail></span></div>
  </section>`;
}

function renderAnswerObject(run: CompletedRun): string {
  return `<section class="panel">
    <div class="panel-head">
      <div>
        <h2>answer_tool Payload</h2>
        <p>The model commits this object. The app validates it before rendering.</p>
      </div>
      <code>CompanyProspectus</code>
    </div>
    <pre>${prettyJson(run.answer)}</pre>
  </section>`;
}

function renderCitations(citations: Citation[]): string {
  return `<div class="citation-list">
    ${citations
      .map(
        (citation) => `<div class="citation">
          <a href="${escapeHtml(citation.url)}">${escapeHtml(citation.title || citation.url)}</a>
          ${citation.quote ? `<blockquote>${escapeHtml(citation.quote)}</blockquote>` : ""}
        </div>`,
      )
      .join("")}
  </div>`;
}

function renderProduct(product: ProductSummary): string {
  const link = product.url
    ? `<a href="${escapeHtml(product.url)}">${escapeHtml(product.url)}</a>`
    : `<span class="muted">No product URL</span>`;
  return `<article class="info-card">
    <div class="card-head">
      <h3>${escapeHtml(product.name)}</h3>
      <span class="chip">product</span>
    </div>
    <p>${escapeHtml(product.description)}</p>
    <div class="source-link">${link}</div>
    ${renderCitations(product.citations)}
  </article>`;
}

function renderAudience(audience: AudienceSummary): string {
  return `<article class="info-card">
    <div class="card-head">
      <h3>${escapeHtml(audience.segment)}</h3>
      <span class="chip">users</span>
    </div>
    <p>${escapeHtml(audience.evidence)}</p>
    ${renderCitations(audience.citations)}
  </article>`;
}

function renderTechnology(technology: TechnologySummary): string {
  return `<article class="info-card">
    <div class="card-head">
      <h3>${escapeHtml(technology.name)}</h3>
      <span class="chip">technology</span>
    </div>
    <p>${escapeHtml(technology.evidence)}</p>
    ${renderCitations(technology.citations)}
  </article>`;
}

function renderNews(article: NewsArticle): string {
  const meta = [article.publisher, article.publishedDate]
    .filter((value): value is string => value !== null)
    .join(" / ");
  return `<article class="info-card">
    <div class="card-head">
      <h3><a href="${escapeHtml(article.url)}">${escapeHtml(article.title)}</a></h3>
      <span class="chip">article</span>
    </div>
    ${meta ? `<small>${escapeHtml(meta)}</small>` : ""}
    <p>${escapeHtml(article.summary)}</p>
    ${renderCitations(article.citations)}
  </article>`;
}

function renderProspectus(run: CompletedRun): string {
  const prospectus = run.answer.prospectus;
  return `<section class="prospectus">
    <div class="hero-card">
      <div>
        <p class="eyebrow">Company Prospectus</p>
        <h2>${escapeHtml(prospectus.company)}</h2>
        <a href="${escapeHtml(prospectus.website)}">${escapeHtml(prospectus.website)}</a>
      </div>
      <div class="hero-meta">
        <span>${escapeHtml(prospectus.industry)}</span>
        <span>${escapeHtml(prospectus.headquarters ?? "Headquarters unclear")}</span>
      </div>
      <p>${escapeHtml(prospectus.summary)}</p>
    </div>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Main Products</h2>
          <p>What the company sells or provides.</p>
        </div>
        <code>${countLabel(prospectus.mainProducts.length, "item", "items")}</code>
      </div>
      <div class="cards">${prospectus.mainProducts.map(renderProduct).join("")}</div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Core Technologies</h2>
          <p>Technical primitives, systems, or infrastructure the company is built around.</p>
        </div>
        <code>${countLabel(prospectus.coreTechnologies.length, "signal", "signals")}</code>
      </div>
      <div class="cards">${prospectus.coreTechnologies.map(renderTechnology).join("")}</div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Users And Customers</h2>
          <p>Who the product appears to be built for.</p>
        </div>
        <code>${countLabel(prospectus.usersAndCustomers.length, "signal", "signals")}</code>
      </div>
      <div class="cards">${prospectus.usersAndCustomers.map(renderAudience).join("")}</div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>News And Articles</h2>
          <p>Recent or useful source material for context.</p>
        </div>
        <code>${countLabel(prospectus.recentNews.length, "source", "sources")}</code>
      </div>
      <div class="cards">${prospectus.recentNews.map(renderNews).join("")}</div>
    </section>
  </section>`;
}

function pollingAttrs(run: ProductRun): string {
  if (run.status !== "running") {
    return "";
  }
  return ` hx-get="/runs/${escapeHtml(run.id)}/fragment" hx-trigger="every 500ms" hx-swap="outerHTML show:none"`;
}

export function renderRun(run: ProductRun): string {
  const statusLabel = run.status.toUpperCase();
  const failure =
    run.status === "failed"
      ? `<section class="empty error">Run failed: ${escapeHtml(run.error ?? "Unknown error.")}</section>`
      : "";
  const output = hasAnswer(run) ? `${renderAnswerObject(run)}${renderProspectus(run)}` : "";
  return `<section id="run-fragment" class="run" data-run-status="${escapeHtml(run.status)}"${pollingAttrs(run)}>
    <div class="status">
      <strong>${escapeHtml(statusLabel)}</strong>
      <span>${escapeHtml(run.query)}</span>
    </div>
    ${renderTrace(run)}
    ${failure}
    ${output}
  </section>`;
}

export function renderHome(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Checkpoint 2 - Exa Company Prospectus</title>
  <script src="https://unpkg.com/htmx.org@2.0.7"></script>
  <style>${styles()}</style>
</head>
<body>
<main>
  <header>
    <p class="eyebrow">Checkpoint 2</p>
    <h1>Research Exa Prospectus</h1>
    <p>One research agent searches with Exa, shows its tool trace, then commits a cited company prospectus for a search API provider.</p>
  </header>
  <form class="bar" action="/api/run" method="post" data-run-form hx-post="/api/run" hx-target="#run" hx-swap="innerHTML show:none">
    <input name="query" value="${escapeHtml(defaultProductQuery)}" />
    <button><span class="button-spinner" aria-hidden="true"></span><span>Run</span></button>
  </form>
  <div id="run" class="empty">Run output appears here.</div>
</main>
<script>
  const form = document.querySelector("[data-run-form]");
  const target = document.getElementById("run");

  form?.addEventListener("submit", () => {
    form.classList.add("is-loading");
    if (target) {
      target.className = "empty is-loading";
      target.innerHTML = '<span class="inline-spinner"></span> Starting research agent...';
      target.scrollIntoView({ block: "start" });
    }
  });

  document.body.addEventListener("htmx:afterRequest", () => {
    form?.classList.remove("is-loading");
    target?.classList.remove("is-loading");
  });

  function scrollTraceToBottom() {
    document.querySelectorAll("[data-trace-container]").forEach((trace) => {
      trace.scrollTop = trace.scrollHeight;
    });
  }

  document.body.addEventListener("htmx:afterSwap", (event) => {
    if (event.target?.querySelector?.("[data-trace-container]") || event.target?.matches?.("#run-fragment")) {
      requestAnimationFrame(scrollTraceToBottom);
    }
  });
</script>
</body>
</html>`;
}

function styles(): string {
  return `
    body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, sans-serif; background: #f5f5f0; color: #20201d; }
    main { max-width: 1220px; margin: 0 auto; padding: 32px 20px 56px; }
    header { margin-bottom: 20px; }
    h1 { margin: 0 0 8px; font-size: 34px; letter-spacing: 0; }
    h2 { margin: 0; font-size: 16px; }
    h3 { margin: 0 0 4px; font-size: 15px; }
    p { margin: 0; color: #5d5d54; }
    a { color: #224f7a; overflow-wrap: anywhere; }
    small { display: block; color: #77776c; overflow-wrap: anywhere; }
    .eyebrow { margin: 0 0 4px; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #68685d; font-weight: 800; }
    .bar { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin: 22px 0; align-items: stretch; }
    input, button, .toggle { padding: 12px; border: 1px solid #b9b9ad; border-radius: 6px; font-size: 15px; background: white; }
    input[type="number"] { width: 54px; padding: 6px; }
    button { background: #20201d; color: white; border-color: #20201d; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
    .toggle { display: inline-flex; align-items: center; gap: 8px; color: #4f4f46; font-weight: 700; }
    .button-spinner, .inline-spinner { display: none; width: 13px; height: 13px; border: 2px solid rgba(255,255,255,.48); border-top-color: white; border-radius: 999px; animation: spin .72s linear infinite; }
    .inline-spinner { display: inline-block; border-color: rgba(32,32,29,.22); border-top-color: #20201d; margin-right: 8px; vertical-align: -2px; }
    .bar.htmx-request .button-spinner, .bar.is-loading .button-spinner, button.htmx-request .button-spinner { display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty, .run, .panel, .hero-card { background: white; border: 1px solid #d9d9ce; border-radius: 8px; }
    .empty { padding: 18px; color: #77776c; }
    .empty.error { color: #7c2414; background: #fff7f4; border-color: #f0b9aa; }
    .run { padding: 16px; box-shadow: 0 14px 34px rgba(32, 32, 29, .07); }
    .status { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0 14px; color: #55554d; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .status span { text-align: right; overflow-wrap: anywhere; }
    .panel { margin-top: 14px; overflow: hidden; }
    .panel-head { display: grid; grid-template-columns: 1fr auto; gap: 12px; align-items: center; padding: 14px 16px; border-bottom: 1px solid #e6e6dd; background: #fbfbf7; }
    .panel-head p { margin-top: 3px; }
    code, .chip { background: #eeeeE6; border: 1px solid #d6d6ca; border-radius: 999px; padding: 5px 9px; color: #4f4f46; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; white-space: nowrap; }
    pre { margin: 0; max-height: 280px; overflow: auto; padding: 14px 16px; background: #20201d; color: #f7f7f2; font: 12px ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
    blockquote { margin: 8px 0 0; color: #4d4d45; border-left: 3px solid #c7c7bc; padding-left: 10px; line-height: 1.45; }
    .trace { padding: 12px; display: grid; gap: 10px; max-height: 620px; overflow-y: auto; overflow-x: hidden; }
    .trace-event { border: 1px solid #e1e1d8; border-radius: 8px; padding: 11px; background: #fff; }
    .trace-line { display: flex; align-items: center; gap: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #57574d; }
    .trace-status { width: 10px; height: 10px; border-radius: 99px; background: #bdbdaf; display: inline-block; flex: 0 0 auto; }
    .trace-event.running .trace-status, .trace-event.thinking .trace-status, .trace-event.responding .trace-status { border: 2px solid #c4b370; border-top-color: #6d5d17; background: transparent; animation: spin .72s linear infinite; }
    .trace-event.done .trace-status { background: #2f8a3f; }
    .trace-event.failed .trace-status { background: #b33a24; }
    .trace-kind { text-transform: uppercase; letter-spacing: .04em; font-weight: 800; }
    .trace-message { margin-top: 7px; color: #34342f; line-height: 1.42; overflow-wrap: anywhere; }
    .trace-wait { margin-top: 8px; color: #77776c; font-size: 13px; }
    .trace-json { margin-top: 10px; border: 1px solid #e6e6dd; border-radius: 6px; overflow: hidden; }
    .trace-json-label, .trace-json summary { padding: 8px 10px; background: #f8f8f2; font-size: 12px; font-weight: 800; color: #57574d; cursor: pointer; }
    .trace-json pre { max-height: 240px; }
    .hero-card { margin-top: 14px; padding: 18px; display: grid; gap: 14px; }
    .hero-card h2 { font-size: 30px; margin: 0 0 5px; }
    .hero-meta { display: flex; flex-wrap: wrap; gap: 8px; }
    .hero-meta span { background: #e8efe8; color: #28522c; border-radius: 999px; padding: 6px 10px; font-size: 13px; font-weight: 800; }
    .cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 14px; }
    .info-card { border: 1px solid #e1e1d8; border-radius: 8px; padding: 12px; min-width: 0; }
    .card-head { display: flex; justify-content: space-between; gap: 10px; align-items: start; margin-bottom: 8px; }
    .source-link { margin-top: 8px; font-size: 13px; }
    .citation-list { display: grid; gap: 8px; margin-top: 10px; }
    .citation { background: #fbfbf7; border: 1px solid #e7e7de; border-radius: 6px; padding: 9px; }
    .citation a { font-size: 13px; }
    .muted { color: #77776c; }
    @media (max-width: 900px) {
      .bar, .panel-head, .cards { grid-template-columns: 1fr; }
      .status { display: grid; }
      .status span { text-align: left; }
    }
  `;
}
