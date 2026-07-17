# Three-Agent Research Table Plan

## Talk Goals

The talk should leave people with these ideas:

- Exa is a strong search primitive for building useful agents.
- Highlights keep web-grounded agents from drowning in tokens.
- Structured schema outputs turn vague agent behavior into product-shaped state.
- Zod types make tool calls and model outputs feel like normal TypeScript engineering.
- Agent engineering is choosing where to use loops, where to use typed transforms, and where to store state.
- Exa is a good place to work if you want to hack on agentic search.

Audience-facing promise:

> We are going to climb from blob-text agents to an inspectable research product. First, a normal chatbot, then a search-backed research agent that still returns prose. Then, a research-agent UX with search reasons, highlights, cited rows, and structured outputs. Finally, a scalable research agent with schema, candidates, enrichments, traces, and validated run state.

Recruiting close:

> If building agentic search systems sounds fun, Exa has a Singapore office and we are hiring.

## Core Idea

Build a research table playground by showing the AI engineer ladder, then pointing out the missing UX:

```text
chatbot
  -> research-text agent
  -> structured cited research agent
  -> scalable research agent
```

The first jump teaches capability: the model can talk, then it can search.
The second jump teaches product shape: research should become rows, reasons, citations, and inspectable state.
The third jump teaches product architecture: separate model calls can produce separate validated objects.

Key line:

> The interesting jump is not chatbot -> agent. The interesting jump is blob text -> inspectable research state.

Workshop arc:

```text
Checkpoint 1: Agent ladder
  -> Chatbot: model call -> blob text
  -> Research-text agent: search_tool -> researched blob text
  -> the UX is still a wall of prose
  -> tool schemas define what the model can call

Checkpoint 2: UX of a research agent
  -> thinking_tool({ stage, note })
  -> Exa search_tool({ query, reason })
  -> highlights as compact evidence
  -> answer_tool({ prospectus })
  -> prospectus has summary, products, users/customers, news, citations
  -> Zod validates what the app can accept

Checkpoint 3: Scalable research agent
  -> Schema Agent produces GeneratedSchema
  -> Prospecting Agent produces CandidateDraft[]
  -> Research Agent produces EnrichmentDraft[]
  -> app validates candidates and enrichments
  -> Result Builder creates ResultRow[]
  -> run page shows traces, citations, and final table
```

Checkpoint naming:

```text
Checkpoint 1: Anatomy of an agent / agent ladder
  -> chatbot baseline
  -> research-text baseline
  -> search_tool
  -> blob-text answer

Checkpoint 2: UX of a research agent
  -> thinking_tool({ stage, note })
  -> search_tool({ query, reason })
  -> answer_tool({ prospectus })
  -> validated prospectus + trace + citations

Checkpoint 3: Scalable research agent
  -> generated schema
  -> candidates
  -> enrichments
  -> traces
  -> final cited table
```

The final workshop project is not a chat app. It is a run page where agents cooperate through shared state:

```text
Schema agent
  -> Prospecting agent
  -> Research/enrichment agent
  -> Deterministic result builder
  -> Cited table
```

Each agent has one job:

- Schema agent: turn vague intent into a list of requested enrichments.
- Prospecting agent: search the web and submit candidate drafts.
- Research/enrichment agent: submit cited enrichment drafts for candidates.

Workshop line:

> The product is not the agent. The product is the state the agents produce.

Mini-Websets line:

> Multi-agent is not the point. The point is that the product wants schema, candidates, enrichments, and results as separate inspectable objects.

## Workshop-Sized Implementation

The local demo should be intentionally small:

- Express for the app server
- htmx for async form submits, polling, and partial HTML swaps
- one starter LLM-backed agent in checkpoint 1
- three smart LLM-backed agents in the final pipeline
- one request runs each checkpoint demo
- small candidate limits
- no durable workflow engine
- no queue
- no model routing
- no production prompt library
- no eval harness
- no feedback loop
- no sophisticated dedup beyond basic URL dedupe

Use fixed live-demo caps unless the speaker changes them on purpose:

- prospectus items per section: default 3, hard cap 5
- prospecting searches: default 3, hard cap 4
- candidates researched: default 6, hard cap 8

This is enough to teach the architecture without turning the workshop repo into a product.

When describing it publicly, call it a workshop-sized implementation or toy structured-research system. Do not frame it as production Websets internals.

## Final Demo Object

Input:

> Find LLM observability and evaluation platforms that support production tracing, offline evals, and self-hosted or VPC deployment.

Output:

- generated enrichment schema
- candidate rows from Exa
- cited enrichments for each candidate
- final result table

The visible fact columns come from the schema agent. `Decision` and `Citations` are system columns derived by deterministic code.
For this query, it might generate:

| Platform         | Website     | Open-source signal | Why Matched                              | Decision | Citations                                  |
| ---------------- | ----------- | ------------------ | ---------------------------------------- | -------- | ------------------------------------------ |
| Example Platform | example.com | Has public repo    | Supports traces, evals, and self-hosting | YES      | row links, with field links when available |

For a different query, the columns change. That is the point.

Example:

> Find open-source TypeScript agent frameworks with active maintenance and tool-calling support.

Could generate:

| Project | Repo URL | Tool Calling Support | Maintenance Signal | Why Matched | Decision | Citations |
| ------- | -------- | -------------------- | ------------------ | ----------- | -------- | --------- |

## Visual Run UX

The final UI should feel like watching a research table assemble itself, not like reading a dashboard.

Screen shape:

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ [ query input                                                            ]  │
│ [live] [3 candidates] [Run]                                                  │
└──────────────────────────────────────────────────────────────────────────────┘

┌─ 1. Schema agent ────────────────────────────────────────────────────────────┐
│ running state: spinner + status badge                                        │
│   schema_agent is turning the query into a typed table contract              │
│   trace: agent_started                                                       │
│   trace: answer_tool(...)                                                    │
│                                                                              │
│ completed state replaces the running block with:                             │
│                                                                              │
│ ┌─ Schema JSON ──────────────────────┐  ┌─ Enrichment Plan ───────────────┐ │
│ │ {                                  │  │ Key        Type       Label      │ │
│ │   "enrichments": [...]             │  │ company    TEXT       Company    │ │
│ │ }                                  │  │ website    URL        Website    │ │
│ │                                    │  │ ai_infra   CRITERION  AI infra   │ │
│ └────────────────────────────────────┘  └─────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘

┌─ 2. Prospecting agent ───────────────────────────────────────────────────────┐
│ running state: spinner + status badge                                        │
│   prospecting_agent is searching Exa for candidate rows                      │
│   trace: search_tool(query, reason)                                          │
│   trace: tool_returned(3 highlighted candidates)                             │
│   trace: answer_tool({ candidates })                                         │
│                                                                              │
│ completed state: trace collapses to one-line receipt                         │
│   Found 3 candidates from 1 Exa search                                       │
│                                                                              │
│ ┌─ Candidate Table ────────────────────────────────────────────────────────┐ │
│ │ Candidate        URL                         Source reason               │ │
│ │ AINEXT           ainext.com.sg/...           bank + AI infra evidence     │ │
│ │ Alauda           alauda.io                   Singapore + MLOps evidence   │ │
│ │ Cortexum AI      cortexum.ai                 AI orchestration evidence    │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘

┌─ 3. Research agent ──────────────────────────────────────────────────────────┐
│ running state: one subrow per candidate, each with its own status badge       │
│                                                                              │
│ AINEXT        researching... trace expands under this candidate id            │
│ Alauda        queued / researching...                                        │
│ Cortexum AI   queued / researching...                                        │
│                                                                              │
│ completed state: per-candidate receipts plus evidence tables                 │
│   Langfuse       DONE     7 enrichments, 7 citations, decision YES           │
│   Phoenix        DONE     7 enrichments, 7 citations, decision YES           │
│   LangWatch      FAILED   0 enrichments, 0 citations, decision FAILED        │
│                                                                              │
│ each successful candidate expands into:                                      │
│   Enrichment | Value | Confidence | Citations                                │
└──────────────────────────────────────────────────────────────────────────────┘

┌─ 4. Final table ─────────────────────────────────────────────────────────────┐
│ Company     Website       HQ          AI focus        Bank example  Decision │
│ AINEXT      ...           unknown     mlops_platform  Akbank        UNCLEAR  │
│ Alauda      ...           Singapore   mlops_platform  none found    YES      │
│ Cortexum    ...           Singapore   mlops_platform  none found    UNCLEAR  │
│                                                                              │
│ Citations drawer below the table                                              │
│ Ding when the result builder commits rows                                     │
└──────────────────────────────────────────────────────────────────────────────┘
```

The important interaction pattern:

```text
query
  -> schema block expands while running
  -> schema block becomes Schema JSON + Enrichment Plan
  -> prospecting block expands while searching
  -> prospecting trace stays open while the candidate table appears
  -> candidate table appears
  -> research block expands under each candidate id
  -> research rows show WAITING / RUNNING / DONE / FAILED
  -> successful research rows show an enrichment + citation evidence table
  -> final table appears
  -> citations appear
  -> ding
```

This lets the audience see the system thinking without leaving a giant wall of logs on screen. The trace is useful while an agent is running. After the agent commits state, the product should mostly show the committed object.

Visual rule:

> Running agents get traces. Completed agents get receipts plus structured objects.

State mapping:

| Pipeline state               | Primary UI                                  | Secondary UI                                       |
| ---------------------------- | ------------------------------------------- | -------------------------------------------------- |
| `schema === null`            | Schema agent trace                          | empty schema placeholder                           |
| `schema !== null`            | Schema JSON + enrichment table              | collapsed schema trace receipt                     |
| `candidates.length === 0`    | Prospecting trace                           | waiting candidate table                            |
| `candidates.length > 0`      | Candidate table + open prospecting trace    | manual collapse control                            |
| `enrichments` in progress    | Candidate subrows with research traces      | spinner per running candidate                      |
| research `validation_failed` | Candidate row marked FAILED                 | trace explains missing or invalid answer_tool call |
| candidate enriched           | Enrichment + citation table under candidate | trace can collapse into receipt                    |
| `results.length > 0`         | Final result table                          | citations drawer and ding                          |
| `status === failed`          | Error receipt near failed stage             | raw trace available below                          |

The UI should keep these concepts visually separate:

- Schema JSON: the literal runtime contract.
- Enrichment Plan: the same schema rendered as a human-readable table.
- Candidate Table: unverified search finds from Exa.
- Research Receipts: one compact receipt per candidate id.
- Final Table: deterministic projection from schema plus enrichments.
- Citations: proof attached to the final rows.

Avoid one big activity feed. The activity feed is only an intermediate view while a stage is running.

### Interactive Trace UX

The trace UI should show operational evidence, not private model chain-of-thought.

Do show:

- tool call inputs
- tool call outputs
- Exa result titles, URLs, and highlights
- answer tool payloads
- Zod validation pass/fail
- committed object counts
- candidate ids
- citation links
- field-level evidence used by the research agent

Do not show:

- hidden chain-of-thought
- giant raw model transcripts
- every token streamed by the model
- low-level provider metadata unless debugging

Better trace event examples:

```ts
type TraceEvent =
  | { type: "agent_started"; agent: AgentName; message: string }
  | { type: "tool_called"; agent: AgentName; toolName: string; inputPreview: unknown }
  | { type: "search_results_returned"; agent: "prospecting"; results: SearchResultPreview[] }
  | { type: "candidate_selected"; agent: "prospecting"; candidateId: CandidateId; reason: string }
  | { type: "candidate_rejected"; agent: "prospecting"; url: string; reason: string }
  | { type: "answer_tool_called"; agent: AgentName; payloadPreview: unknown }
  | { type: "validation_started"; agent: AgentName; target: string }
  | { type: "validation_passed"; agent: AgentName; target: string }
  | { type: "validation_failed"; agent: AgentName; target: string; message: string }
  | { type: "object_committed"; agent: AgentName; objectType: string; count: number }
  | {
      type: "field_enriched";
      agent: "research";
      candidateId: CandidateId;
      key: EnrichmentKey;
      citationCount: number;
    }
  | {
      type: "row_committed";
      agent: "result-builder";
      candidateId: CandidateId;
      decision: Decision;
    };
```

Interactive behaviors:

| Interaction              | Why it helps                                                      |
| ------------------------ | ----------------------------------------------------------------- |
| Click a trace event      | Highlight the object it created or changed                        |
| Click a candidate row    | Expand the prospecting evidence: source query, reason, highlights |
| Click an enrichment cell | Open citations used for that exact field                          |
| Hover a criterion pill   | Show pass/fail/unclear instructions from the generated schema     |
| Expand `search_tool`     | Show Exa query, returned result titles, and highlights            |
| Expand `answer_tool`     | Show the structured payload submitted by the agent                |
| Expand validation        | Show which Zod/runtime checks passed                              |
| Replay run               | Animate committed objects in original event order                 |

The UI should make causality obvious:

```text
search_tool result
  -> candidate_selected
  -> candidate table row
  -> research field_enriched events
  -> final result row
  -> citation drawer
```

Suggested visual layout for a trace card:

```text
┌─ search_tool ────────────────────────────────────────────────────────────────┐
│ Query                                                                       │
│   Singapore AI infrastructure vendors banks MLOps case study                │
│                                                                              │
│ Returned 10 highlighted results                                              │
│                                                                              │
│ 1. AINEXT                                                                    │
│    https://ainext.com.sg/industry/banks.php                                  │
│    "We help banks of all sizes achieve their lending objectives"             │
│    [select as candidate] [open]                                               │
│                                                                              │
│ 2. Alauda                                                                    │
│    https://www.alauda.io/                                                     │
│    "AI infrastructure stack..."                                               │
│    [select as candidate] [open]                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

Suggested visual layout for an enrichment trace:

```text
┌─ AINEXT / sells_to_banks ────────────────────────────────────────────────────┐
│ Criterion: Sells to banks?                                                   │
│ Decision: YES                                                                │
│ Confidence: high                                                             │
│ Citation: AINEXT banks industry page                                         │
│ Quote: "We help banks of all sizes achieve their lending objectives"          │
│ [highlight final table cell] [open citation]                                 │
└──────────────────────────────────────────────────────────────────────────────┘
```

Best demo interaction:

```text
1. Run query.
2. Schema block finishes.
3. Click "Website" in enrichment plan.
4. Prospecting starts; expand search_tool to show Exa highlights.
5. Candidate table appears.
6. Click AINEXT; see source query and highlights.
7. Research starts; watch candidate subrows fill field-by-field.
8. Click a YES/UNCLEAR pill; see criterion instructions and citation.
9. Final table appears; click citations.
10. Ding.
```

This makes the demo feel less like a static result page and more like an inspectable agent run.

## Workshop Checkpoints

The workshop should feel like three clean unlocks, not a tour through every file.

### Checkpoint 1: Agent Ladder

Start with the thing most AI engineers already recognize, then show why it is not enough.

```text
Chatbot
  -> model call
  -> blob text

Research-text agent
  -> search_tool
  -> model call
  -> researched blob text

Lesson
  -> tool calls make the model more capable
  -> they do not automatically make the UX better
```

What gets built:

- a tiny chatbot function
- a tiny research-text agent function
- one Exa-backed `search_tool`
- a Zod input schema for the tool call
- a simple view that makes the blob-text limitation obvious

Learning points:

- Calling a model is the new hello world.
- Giving the model a search tool is the next hello world.
- Tool schemas define what the model can call.
- Search-backed research can improve facts while still returning a weak product shape.
- The audience should feel the gap: why are we still reading a paragraph?

Stage line:

> Tool calls make the model more capable. They do not automatically make the product more usable.

This checkpoint gives the audience the baseline ladder before the research UX idea appears.

### Checkpoint 2: UX of a Research Agent

Now make the research output legible.

```text
query
  -> thinking_tool({ stage, note })
  -> search_tool({ query, reason })
  -> Exa results with highlights
  -> answer_tool({ prospectus })
  -> validated company prospectus
  -> trace + citation receipts
```

What gets built:

- one research agent with Exa observation
- `thinking_tool({ stage, note })` for public trace updates
- `search_tool({ query, reason })`
- `contents: { highlights: true }`
- `answer_tool({ prospectus })` bound to a Zod output schema
- prospectus fields: company, website, summary, industry, products, users/customers, news
- validation before rendering
- prospectus view with citation links

The important distinction:

- `search_tool.reason`: why the agent is making this search
- row `reason`: why this candidate got this decision
- citation: the actual evidence for the row

Learning points:

- Exa search is controlled web observation.
- Highlights give the model compact evidence.
- `reason` is interpretability for the run, not proof.
- Citations prove facts.
- Structured outputs turn the answer into something software can render.
- The app decides what state is real by validating before rendering.

Stage line:

> This is the jump from better blob text to inspectable research state.

Checkpoint 2 stage line:

> `reason` explains the move. Citations prove the claim.

### Checkpoint 3: Scalable Research Agent

The last checkpoint turns the research-agent UX into a Websets-shaped architecture.

```text
query
  -> Schema Agent -> GeneratedSchema
  -> Prospecting Agent -> CandidateDraft[] -> Candidate[]
  -> Research Agent -> EnrichmentDraft[] -> Enrichment[]
  -> Result Builder -> ResultRow[]
  -> Run page with traces and citations
```

What gets built:

- Schema Agent that produces `GeneratedSchema`
- Prospecting Agent that submits `CandidateDraft[]`; the app validates `Candidate[]`
- Research Agent that submits `EnrichmentDraft[]`; runtime checks validate it against the generated schema
- deterministic Result Builder that builds `ResultRow[]`
- `Run` as the frontend-rendered state object
- `TraceEvent` emitted around every tool call and accepted answer
- per-agent blocks that show traces while running
- schema, candidate, enrichment, and result renderers
- row-level citation drawer
- small final ding when results land

The split is justified by product state:

- The UI wants to show the generated schema.
- The UI wants to show candidate rows before they are verified.
- The UI wants to show cited enrichments per candidate.
- The final table should be normal deterministic code.

The checkpoint 3 UI should feel like a mini-Websets run page:

```text
Run
  schema
  candidates
  enrichments
  results
  traces
```

Learning points:

- Traces explain execution; citations prove rows.
- Tool wrappers can emit `tool_called` and `tool_returned`.
- Accepted answer-tool outputs become product state.
- Research traces include `candidateId`, so the UI can group progress under rows.
- Local mode can return a completed `RunResponse` and replay events.
- Hosted mode can stream the same event shape later.
- Once typed state exists, normal software engineering takes over.

Stage line:

> The agent is not the product. The product is the inspectable state around it.

Keep this checkpoint visual and fast. It should make the system feel real without turning the workshop into a frontend lecture.

## 90-Minute Run Of Show

```text
0-7     Show the final demo first
7-20    Checkpoint 1: agent ladder and blob-text baseline
20-45   Checkpoint 2: UX of a research agent
45-75   Checkpoint 3: scalable research agent
75-85   Production gaps and what the workshop version omits
85-90   Exa CTA and questions
```

## Repo Layout

The workshop repo should be organized by full runnable checkpoints, not by a single app that mutates during the talk.

Each checkpoint directory is a complete working version of the project at that stage. That gives the audience a clean escape hatch if they fall behind, and it lets the talk move by comparing checkpoints rather than live-coding every line.

If renaming folders to match the new story, the target layout is:

```text
research-table-workshop/
  README.md
  .env.example

  checkpoints/
    01-agent-ladder/
      README.md
      package.json
      tsconfig.json
      src/
        01-chatbot.ts
        02-research-agent-text.ts
        03-research-agent-citations.ts
        agent-ladder.ts
        shared.ts
        smoke.ts

    02-research-agent-ux/
      README.md
      package.json
      tsconfig.json
      src/
        product-server.ts
        product-research.ts
        product-schemas.ts
        product-smoke.ts
        lib/
          errors.ts
        ui/
          render-product.ts

    03-fake-websets/
      README.md
      package.json
      tsconfig.json
      src/
        server.ts
        agents/
          schema-agent.ts
          prospecting-agent.ts
          research-agent.ts
        lib/
          schemas.ts
          models.ts
          exa.ts
          run-pipeline.ts
          result-builder.ts
          runtime-validation.ts
          trace.ts
          rate-limit.ts
          snapshots.ts
        ui/
          render-run.ts
          citation-drawer.ts
          ding.ts
```

No classes needed. Use typed functions.

Checkpoint responsibilities:

- `01-agent-ladder`: chatbot baseline, text research agent, cited research agent, Exa `search_tool`, typed `answer_tool`.
- `02-research-agent-ux`: `thinking_tool`, Exa `search_tool({ query, reason })`, highlights, typed `answer_tool({ prospectus })`, cited company prospectus.
- `03-fake-websets`: schema agent, prospecting agent, research agent, deterministic result builder, runtime schema validation, run page, citation drawer, final ding, hosted guardrail stubs.

Common file responsibilities, when the file exists:

- `server.ts`: Express app, API routes, htmx partial routes, static frontend serving.
- `agents/*`: AI SDK agent functions for that checkpoint.
- `lib/schemas.ts`: Zod schemas, branded id helpers, and exported TypeScript types.
- `lib/models.ts`: AI SDK model setup and provider selection.
- `lib/exa.ts`: Exa client wrapper for search with highlights.
- `lib/run-pipeline.ts`: orchestration for multi-agent runs.
- `lib/result-builder.ts`: deterministic `schema + candidates + enrichments -> ResultRow[]`.
- `lib/runtime-validation.ts`: checks model output against the generated runtime schema.
- `lib/trace.ts`: trace event helpers and tool wrappers.
- `lib/rate-limit.ts`: local and hosted request limits.
- `lib/snapshots.ts`: canned final-checkpoint runs for fallback mode.
- `ui/*`: server-rendered HTML fragments for htmx swaps in the current checkpoint.

Slides are external to the repo. Do not keep a local `slides/` folder in the GitHub upload.
Use the shared link for the deck, repo, and room resources: `http://bit.ly/4tB6u9k`.

## Core Schemas And Objects

Keep the object model small. Checkpoint 1 needs a fixed company prospectus answer. The final checkpoints need one generated schema, search candidates, cited enrichments, and result rows.

### Company Prospectus Answer

Checkpoint 1 uses a deliberately fixed answer shape before the schema agent exists.

```ts
type StarterResearchAnswer = {
  prospectus: {
    company: string;
    website: string;
    summary: string;
    industry: string;
    headquarters: string | null;
    mainProducts: ProductSummary[];
    coreTechnologies: TechnologySummary[];
    usersAndCustomers: AudienceSummary[];
    recentNews: NewsArticle[];
  };
};
```

This is the teaching bridge: first show `search_tool -> answer_tool({ prospectus })`, then replace the fixed company shape with a generated schema, candidates, and committed enrichments.

### Branded IDs And Keys

Use branded strings in TypeScript so keys and ids do not blur together in helper functions.
Model outputs are still plain JSON strings; Zod parsers or tiny factory functions brand them after validation.

```ts
type Brand<T, Name extends string> = T & { readonly __brand: Name };

type RunId = Brand<string, "RunId">;
type CandidateId = Brand<string, "CandidateId">;
type EnrichmentId = Brand<string, "EnrichmentId">;
type EnrichmentKey = Brand<string, "EnrichmentKey">;
type TraceId = Brand<string, "TraceId">;
```

### Run

`Run` is the one object the final pipeline frontend renders. Checkpoint 1 can render `StarterResearchAnswer` directly.

```ts
type Run = {
  id: RunId;
  query: string;
  status: RunStatus;
  schema: GeneratedSchema | null;
  candidates: Candidate[];
  enrichments: Enrichment[];
  results: ResultRow[];
  traces: TraceEvent[];
  createdAt: string;
  updatedAt: string;
};

type RunStatus = "idle" | "running" | "completed" | "failed";
```

Mental model:

- `schema`: the runtime schema the schema agent generated
- `candidates`: what Exa search found
- `enrichments`: cited facts attached to candidates
- `results`: the final table projection
- `traces`: execution events shown while the agents are running

During execution, `schema` starts as `null`, arrays start empty, and committed objects fill in as answer tools are called.

### GeneratedSchema

`GeneratedSchema` is the schema agent's answer. It is not a search plan.

```ts
type GeneratedSchema = {
  enrichments: EnrichmentSpec[];
};
```

A criterion is not a separate object category. It is just an enrichment spec whose `type` is `CRITERION`.

The schema agent's important job is generating `humanDescription` and `specificInstructions`. Those instructions are later passed to the research/enrichment agent.

### EnrichmentSpec

`EnrichmentSpec` describes one thing the research agent should produce for each candidate.

```ts
type EnrichmentType = "CRITERION" | "TEXT" | "URL" | "NUMBER" | "BOOLEAN" | "ENUM";

type BaseEnrichmentSpec<TType extends EnrichmentType, TData> = {
  key: EnrichmentKey;
  label: string;
  type: TType;
  humanDescription: string;
  specificInstructions: string;
  data: TData;
};

type EnrichmentSpec = CriterionSpec | TextSpec | UrlSpec | NumberSpec | BooleanSpec | EnumSpec;
```

`type` is the discriminator. `data` is the subtype-specific configuration.

```ts
type CriterionSpec = BaseEnrichmentSpec<
  "CRITERION",
  {
    passWhen: string;
    failWhen: string;
    unclearWhen: string;
  }
>;

type TextSpec = BaseEnrichmentSpec<
  "TEXT",
  {
    maxLength: number;
  }
>;

type UrlSpec = BaseEnrichmentSpec<
  "URL",
  {
    allowedSchemes: string[];
  }
>;

type NumberSpec = BaseEnrichmentSpec<
  "NUMBER",
  {
    unit: string | null;
  }
>;

type BooleanSpec = BaseEnrichmentSpec<
  "BOOLEAN",
  {
    trueWhen: string;
    falseWhen: string;
  }
>;

type EnumSpec = BaseEnrichmentSpec<
  "ENUM",
  {
    options: string[];
  }
>;
```

Example schema-agent output:

```ts
{
  enrichments: [
    {
      key: "ai_infra",
      label: "AI infrastructure",
      type: "CRITERION",
      humanDescription: "Does this candidate build AI infrastructure?",
      specificInstructions:
        "Look for evidence that the company builds infrastructure, tooling, data, eval, deployment, or workflow systems for AI applications. Do not count generic AI consulting.",
      data: {
        passWhen:
          "The evidence describes a concrete AI infrastructure product or developer/enterprise platform.",
        failWhen:
          "The candidate is only a services firm, agency, unrelated SaaS, or vague AI wrapper.",
        unclearWhen:
          "The evidence hints at AI infrastructure but does not prove a concrete product.",
      },
    },
    {
      key: "company",
      label: "Company",
      type: "TEXT",
      humanDescription: "Company or product name.",
      specificInstructions:
        "Return the shortest canonical company or product name supported by the citation.",
      data: {
        maxLength: 80,
      },
    },
    {
      key: "website",
      label: "Website",
      type: "URL",
      humanDescription: "Canonical company URL.",
      specificInstructions:
        "Return the best canonical homepage or product URL. Prefer the candidate URL if it is already canonical.",
      data: {
        allowedSchemes: ["https"],
      },
    },
  ];
}
```

### Candidate

`Candidate` is the canonical object committed after prospecting. It is not a verified row.

The prospecting model returns `CandidateDraft[]`. The app adds `id` and `seenAt` when it commits the drafts.

```ts
type CandidateDraft = {
  title: string;
  url: string;
  highlights: string[];
  sourceQuery: string;
  sourceReason: string;
};
```

```ts
type Candidate = {
  id: CandidateId;
  title: string;
  url: string;
  highlights: string[];
  sourceQuery: string;
  sourceReason: string;
  seenAt: string;
};
```

### Enrichment

`Enrichment` is one cited fact about one candidate.

There is no separate grade object. A grade-like decision is just an enrichment with `type: "CRITERION"`.

The research model returns `EnrichmentDraft[]`. The app already knows the candidate being researched, so it adds `id`, `candidateId`, and `createdAt` when it commits the drafts.

```ts
type EnrichmentDraft = {
  key: string;
  label: string;
  type: EnrichmentType;

  data: EnrichmentData;
  reasoning: string;
  confidence: Confidence;
  citations: Citation[];
};
```

`key` is a plain string in the model output. Runtime validation checks that it matches a generated schema key; normalization then brands it as `EnrichmentKey` on the canonical `Enrichment`.

```ts
type Enrichment = {
  id: EnrichmentId;
  candidateId: CandidateId;

  key: EnrichmentKey;
  label: string;
  type: EnrichmentType;

  data: EnrichmentData;
  reasoning: string;
  confidence: Confidence;
  citations: Citation[];
  createdAt: string;
};

type EnrichmentData =
  | CriterionEnrichmentData
  | TextEnrichmentData
  | UrlEnrichmentData
  | NumberEnrichmentData
  | BooleanEnrichmentData
  | EnumEnrichmentData;

type CriterionEnrichmentData = {
  type: "CRITERION";
  decision: Decision;
};

type TextEnrichmentData = {
  type: "TEXT";
  value: string | null;
};

type UrlEnrichmentData = {
  type: "URL";
  value: string | null;
};

type NumberEnrichmentData = {
  type: "NUMBER";
  value: number | null;
};

type BooleanEnrichmentData = {
  type: "BOOLEAN";
  value: boolean | null;
};

type EnumEnrichmentData = {
  type: "ENUM";
  value: string | null;
};

type Decision = "YES" | "NO" | "UNCLEAR";
type Confidence = "low" | "medium" | "high";
```

Criterion enrichment example:

```ts
{
  id: "e_001",
  candidateId: "c_001",
  key: "banking_buyer",
  label: "Banking buyer signal",
  type: "CRITERION",
  data: {
    type: "CRITERION",
    decision: "YES"
  },
  reasoning: "The customer page mentions financial institutions and compliance teams.",
  confidence: "medium",
  citations: [{ url: "https://example.com/customers", title: "Customers" }],
  createdAt: "2026-05-13T10:00:00.000Z"
}
```

Field enrichment example:

```ts
{
  id: "e_002",
  candidateId: "c_001",
  key: "website",
  label: "Website",
  type: "URL",
  data: {
    type: "URL",
    value: "https://example.com"
  },
  reasoning: "The candidate URL is the canonical company homepage.",
  confidence: "high",
  citations: [{ url: "https://example.com" }],
  createdAt: "2026-05-13T10:00:01.000Z"
}
```

### Citation

Citations are the audit surface.

```ts
type Citation = {
  url: string;
  title?: string;
  quote?: string;
};
```

Citations prove the row. Traces explain the run. When Exa highlights are the only evidence, `quote` should be a short excerpt from those highlights.

### Answer Tool Outputs

The agent never free-texts the state it is committing. It calls an answer tool bound to a schema.

Answer tools return model-authored state. The app normalizes that state into canonical objects before writing it to `Run`.

```ts
type StarterResearchAnswer = {
  prospectus: CompanyProspectus;
};

type SchemaAnswer = {
  schema: GeneratedSchema;
};

type ProspectingAnswer = {
  candidates: CandidateDraft[];
};

type EnrichmentAnswer = {
  enrichments: EnrichmentDraft[];
};
```

### TraceEvent

`TraceEvent` is for live execution visibility. It is not evidence for the final row; citations are evidence.

```ts
type AgentName = "starter-research" | "schema" | "prospecting" | "research" | "result-builder";

type TraceEvent = {
  id: TraceId;
  runId: RunId;
  agent: AgentName;
  type:
    | "agent_started"
    | "tool_called"
    | "tool_returned"
    | "answer_committed"
    | "validation_passed"
    | "validation_failed"
    | "agent_completed"
    | "error";
  message: string;
  toolName?: "search_tool" | "answer_tool";
  candidateId?: CandidateId;
  enrichmentId?: EnrichmentId;
  createdAt: string;
};

type TraceInput = Omit<TraceEvent, "id" | "runId" | "createdAt">;
```

Frontend rule:

> Show traces while the model is running. Render structured state only after an answer tool commits.

Research-agent trace events should always include `candidateId`. If an event is about one committed enrichment, include `enrichmentId` too.

That lets the UI group live trace subrows under the candidate/result row:

```ts
const tracesByCandidate = groupBy(
  run.traces.filter((trace) => trace.candidateId),
  (trace) => trace.candidateId,
);
```

### ResultRow

`ResultRow` is deterministic output built from a candidate and its enrichments.

```ts
type ResultRow = {
  candidateId: CandidateId;
  decision: Decision;
  values: Record<string, Enrichment>;
  citations: Citation[];
};
```

`values` is keyed by `EnrichmentSpec.key`.
It contains every committed enrichment for the candidate, including `CRITERION` enrichments. The table only renders non-`CRITERION` enrichments as visible columns.

The table renderer does:

```ts
for (const spec of schema.enrichments) {
  if (spec.type !== "CRITERION") {
    const enrichment = row.values[spec.key];
    render(enrichment && "value" in enrichment.data ? enrichment.data.value : null);
  }
}
```

## Agent Implementations

### Shared search_tool

`search_tool` is the only web observation tool.

```ts
type SearchToolInput = {
  query: string;
  reason: string;
};
```

Backed by Exa:

```ts
POST /search
{
  query,
  type: "auto",
  numResults,
  contents: { highlights: true }
}
```

Returns compact search results with highlights.

### Checkpoint 1: Company Prospectus Agent

Purpose:

Teach the anatomy of an agent before introducing multi-agent state.

Workshop implementation:

- use AI SDK `streamText` or `generateText` with tool calling
- give the model Exa-backed `search_tool`
- force the final answer through `answer_tool`
- parse the answer with Zod before rendering it

Tools:

```text
search_tool
answer_tool
```

#### search_tool

Use the shared Exa-backed `search_tool`.

#### answer_tool

The starter agent commits a fixed prospectus shape:

```ts
type StarterResearchAnswer = {
  prospectus: CompanyProspectus;
};
```

Workshop point:

> Before multi-agent orchestration, understand one loop: observe with tools, commit with a typed answer.

### Agent 1: Schema Agent

Purpose:

Turn a broad query into a runtime schema.

Workshop implementation:

- use a smart general-purpose model
- ask it to generate the enrichment schema directly
- commit through `answer_tool`
- validate with `SchemaAnswerSchema` and `GeneratedSchemaZod`

Tools:

```text
answer_tool
```

#### answer_tool

```ts
type SchemaAnswer = {
  schema: GeneratedSchema;
};
```

The schema agent has no observation tool. It only commits a generated schema.

Workshop point:

> The schema agent turns vibes into a contract.

Trace behavior:

- emit `agent_started` before schema generation
- emit `validation_passed` or `validation_failed` after Zod validation
- emit `answer_committed` when the validated schema is committed
- emit `agent_completed` after the generated schema is accepted

### Agent 2: Prospecting Agent

Purpose:

Find candidate rows on the web.

The schema agent does not precompute search queries. The prospecting agent owns search strategy because it can inspect the schema, decide what to search, call Exa, look at the returned highlights, and search again if needed.

Workshop implementation:

- use a smart model with tool calling
- give it `search_tool` and `answer_tool`
- cap search rounds and candidate count aggressively

Tools:

```text
search_tool
answer_tool
```

#### search_tool

The only way the agent gets web evidence. Use the shared Exa-backed `search_tool`.

#### answer_tool

The only way the prospecting agent is allowed to finish.

```ts
type ProspectingAnswer = {
  candidates: CandidateDraft[];
};
```

In Vercel AI SDK terms, this is a tool bound to `ProspectingAnswerSchema`. The agent does not free-text its answer. It submits typed candidate drafts; the app commits canonical candidates with ids and timestamps.

Conceptual rule:

> `search_tool` gathers evidence. `answer_tool` commits candidates.

Trace behavior:

- emit `agent_started` before the first search
- emit `tool_called` before each `search_tool`
- emit `tool_returned` after Exa returns highlights
- emit `answer_committed` when validated candidate drafts are committed
- emit `agent_completed` after canonical candidates are appended to the run

### Agent 3: Research/Enrichment Agent

Purpose:

Attach cited, highlight-backed enrichments to candidates.

This agent should be one structured model call per candidate, with small local concurrency. It does not get a second search tool.

Workshop implementation:

- use a smart model for each candidate
- ask for all requested enrichments for that candidate
- validate returned enrichments against the generated schema
- run only a small number of candidates locally

For each candidate:

```ts
researchAgent({
  query,
  schema,
  candidate
}) -> EnrichmentAnswer
```

#### answer_tool

The research agent submits enrichment drafts through an answer tool:

```ts
type EnrichmentAnswer = {
  enrichments: EnrichmentDraft[];
};
```

The same static `EnrichmentSchema` can represent both criterion checks and normal field values:

- `data.type: "CRITERION"` uses `data.decision`
- all other `data.type` variants use `data.value`

Workshop point:

> Everything after search is enrichment. Some enrichments answer "does this meet a criterion?" Others answer "what value goes in this column?"

Trace behavior:

- emit `agent_started` for each candidate being researched
- retry the candidate up to three times if `answer_tool` is missing or fails runtime validation
- emit `validation_passed` or `validation_failed` after runtime schema checking
- emit `answer_committed` when that candidate's validated enrichments are committed
- emit `agent_completed` after validated enrichments are appended to the run

## AI SDK Mapping

Use Vercel AI SDK as the orchestration layer, not as the source of truth.

Agent loop:

```ts
streamText({
  model,
  tools,
  stopWhen: [hasToolCall("answer_tool"), stepCountIs(maxSteps)],
});
```

Tool mapping:

- `search_tool`: AI SDK tool with a Zod `inputSchema` and an `execute` function that calls Exa.
- `answer_tool`: AI SDK tool with a Zod `inputSchema`; its call arguments are parsed, runtime-checked, normalized, then committed to the checkpoint response or final `Run`.
- `stepCountIs`: guardrail so the agent cannot loop forever.
- `hasToolCall("answer_tool")`: stop condition that treats the answer call as the commit boundary.

Retry rule:

```text
call model with forced answer_tool
  -> if answer_tool commits valid state, continue
  -> if answer_tool is missing, retry with a repair prompt
  -> if answer_tool args fail runtime validation, retry with the validation error
  -> after 3 failed attempts, mark that candidate FAILED and keep other rows moving
```

This makes the demo robust without hiding the useful lesson: models can be guided toward schemas, but the app still needs bounded retries and runtime checks.

Commit flow:

```text
model proposes tool call
  -> AI SDK validates tool-call args against Zod
  -> app runs tool wrapper
  -> wrapper emits trace events
  -> answer_tool args pass runtime validation
  -> app adds ids, timestamps, and candidate links when needed
  -> app commits typed state to the checkpoint response or final Run
```

Important distinction:

> AI SDK helps the model follow schemas. The app still decides what gets committed.

## Runtime Schema Checking

Runtime checking has two layers.

### 1. Static Zod Shape

Zod verifies that the model returned structurally valid objects:

```ts
SchemaAnswerSchema.parse(toolArgs);
GeneratedSchemaZod.parse(schema);
ProspectingAnswerSchema.parse(toolArgs);
EnrichmentAnswerSchema.parse(toolArgs);
```

This catches bad JSON shape.

### 2. Runtime Schema Validation

The schema can change at runtime, so static TypeScript cannot prove that an enrichment matches the generated schema.

Validate every enrichment draft against `GeneratedSchema` before normalizing it into a canonical `Enrichment`:

```ts
function validateEnrichmentDraftAgainstSchema(
  enrichment: EnrichmentDraft,
  schema: GeneratedSchema,
): EnrichmentDraft {
  const spec = findSpec(schema, enrichment.key);

  if (!spec) {
    throw new Error(`Unknown enrichment key: ${enrichment.key}`);
  }

  if (enrichment.type !== spec.type) {
    throw new Error(`Expected ${spec.type}, got ${enrichment.type}`);
  }

  if (enrichment.data.type !== spec.type) {
    throw new Error(`Expected data.${spec.type}, got data.${enrichment.data.type}`);
  }

  if (spec.type === "CRITERION" && !("decision" in enrichment.data)) {
    throw new Error(`Criterion ${spec.key} missing decision`);
  }

  if (spec.type !== "CRITERION" && !("value" in enrichment.data)) {
    throw new Error(`Field ${spec.key} missing value`);
  }

  if (
    spec.type === "TEXT" &&
    enrichment.data.type === "TEXT" &&
    enrichment.data.value !== null &&
    enrichment.data.value.length > spec.data.maxLength
  ) {
    throw new Error(`Text field ${spec.key} exceeds maxLength`);
  }

  if (spec.type === "URL" && enrichment.data.type === "URL" && enrichment.data.value !== null) {
    const scheme = new URL(enrichment.data.value).protocol.replace(":", "");
    if (!spec.data.allowedSchemes.includes(scheme)) {
      throw new Error(`URL field ${spec.key} uses disallowed scheme`);
    }
  }

  if (
    spec.type === "ENUM" &&
    enrichment.data.type === "ENUM" &&
    enrichment.data.value !== null &&
    !spec.data.options.includes(enrichment.data.value)
  ) {
    throw new Error(`Enum field ${spec.key} returned an unknown option`);
  }

  return enrichment;
}
```

Also validate each candidate's enrichment set before appending it to the run:

- exactly one enrichment per `EnrichmentSpec.key`
- no duplicate enrichment keys for the same candidate
- every enrichment is attached only to the candidate currently being researched

After the draft set passes validation, normalization brands each key and attaches `id`, `candidateId`, and `createdAt`.

Workshop line:

> Zod checks the shape. Runtime schema validation checks whether the model obeyed the generated schema.

## Toy Prompts

These are workshop prompts, not production prompts. They should be clear, small, and easy to explain on stage.

### Starter Research Agent Prompt

Tools:

```text
search_tool(query: string, reason: string)
answer_tool(input: StarterResearchAnswer)
```

System:

```text
You are a company research agent that writes a compact prospectus.

Given one company or product, search the web with Exa and return a cited company prospectus.

Use search_tool to gather web evidence.
Use answer_tool to commit the final structured prospectus.

Rules:
- Search before answering.
- Use highlights as evidence.
- Do not grade the company.
- Do not prospect for multiple companies.
- Include summary, industry, main products, core technologies, users/customers, and useful news/articles.
- Every product, core technology, user/customer segment, and news item needs citations.
- Do not invent facts.
- Finish only by calling answer_tool.
```

User:

```text
User query:
{{query}}

Build the prospectus, then call answer_tool with `{ prospectus }`.
```

What this should teach:

> A useful agent is a loop with observation tools and one typed commit point.

### Shared Final-Pipeline System Context

Put this at the top of the three final pipeline agent prompts:

```text
You are part of a structured web research system.

The system turns a broad user research query into:

1. a generated schema describing what facts to check,
2. web candidates found with Exa search,
3. cited enrichments attached to those candidates,
4. a final table that a product can render.

The user should be able to inspect each final row through citations.
Do not write long prose unless a schema field explicitly asks for it.
Optimize for committing useful structured state.

The pipeline is:
Schema Agent -> Prospecting Agent -> Research Agent -> deterministic Result Builder.

Tools control what an agent can observe.
answer_tool controls what an agent can commit.
```

### Schema Agent Prompt

Tools:

```text
answer_tool(input: SchemaAnswer)
```

System:

```text
You design small, typed schemas for web research agents.

You are the first agent in a three-agent pipeline:
1. You generate the schema: what to check and what table fields to fill.
2. A prospecting agent will read your schema and search the web for candidate results.
3. A research agent will read your schema and produce cited enrichments for each candidate.
4. Deterministic code will turn those enrichments into the final table.

Given a user query, generate the enrichment schema for a small structured-research system.
The schema should describe what facts we need to establish for each candidate result.

Rules:
- Always return 2-4 CRITERION enrichments that decide whether a candidate belongs.
- Always return 3-5 non-CRITERION enrichments that become visible table columns.
- Do not generate search queries. Another agent owns search strategy.
- Each enrichment must have a stable snake_case key, a short label, a type, a human description, specific instructions, and type-specific data.
- CRITERION enrichments must include passWhen, failWhen, and unclearWhen.
- TEXT enrichments must include maxLength.
- URL enrichments must only allow https.
- Keep the schema small enough for a live workshop.
- Finish only by calling answer_tool.
```

User:

```text
User query:
{{query}}

Create the generated schema for this research task, then call answer_tool with `{ schema }`.
```

What this should teach:

> The schema agent turns the user's vague request into the contract every later agent follows.

### Prospecting Agent Prompt

Tools:

```text
search_tool(query: string, reason: string)
answer_tool(input: ProspectingAnswer)
```

System:

```text
You are a web prospecting agent.

You are the second agent in a three-agent pipeline:
1. The schema agent already generated the schema you will receive.
2. You search the web for candidate results that may satisfy that schema.
3. A research agent will later verify and enrich each candidate you submit.
4. Deterministic code will turn those enrichments into the final table.

Your job is to find candidate web results that might satisfy the generated schema.
You do not verify candidates. You only find plausible candidates with useful highlights.

Use search_tool to search the web with Exa.
Each search query must have a short reason explaining what you are trying to find.

Rules:
- Inspect the generated schema before searching.
- Search for candidates likely to satisfy the CRITERION enrichments.
- Prefer precise searches over broad vague searches.
- Use at most {{maxSearches}} search_tool calls.
- Return at most {{maxCandidates}} CandidateDraft objects.
- Every CandidateDraft must include title, url, highlights, sourceQuery, and sourceReason.
- Candidate highlights must come from search_tool results, not from your own summary.
- Do not include id or seenAt; the app adds those when it commits the drafts.
- Deduplicate by URL.
- Do not invent candidates.
- Commit candidates only by calling answer_tool.
```

User:

```text
User query:
{{query}}

Generated schema:
{{schema}}

Find candidate results. Use search_tool first, then call answer_tool with `{ candidates }`.
```

What this should teach:

> The prospecting agent owns search strategy. The schema tells it what a useful candidate would look like, but it decides what to search.

### Research/Enrichment Agent Prompt

Tools:

```text
answer_tool(input: EnrichmentAnswer)
```

System:

```text
You are a careful web research agent.

You are the third agent in a three-agent pipeline:
1. The schema agent generated the schema you will receive.
2. The prospecting agent found the candidate you will receive.
3. You produce cited enrichments for that candidate.
4. Deterministic code will validate your enrichments and build the final table.

Your job is to produce cited enrichments for exactly one candidate.
Use only the supplied candidate title, URL, and highlights. Do not browse. Do not use outside knowledge.

For every enrichment spec in the generated schema, return exactly one EnrichmentDraft object for this candidate. Do not include id, candidateId, or createdAt; the app adds those when it commits the draft.

Rules:
- The enrichment key, label, and type must exactly match the spec.
- For CRITERION specs, return data.type = "CRITERION" and decision = "YES", "NO", or "UNCLEAR".
- For non-CRITERION specs, return data.type matching the spec and a value. Use null when the supplied evidence cannot support a value.
- Every enrichment must include reasoning, confidence, and citations.
- Citations must use only the candidate URL or URLs present in supplied evidence.
- When possible, citation.quote should be a short excerpt copied from the supplied highlights.
- Do not invent facts that are not supported by highlights.
- Prefer UNCLEAR over YES when evidence is weak.
- Finish only by calling answer_tool.
```

User:

```text
User query:
{{query}}

Generated schema:
{{schema}}

Candidate:
{{candidate}}

Return cited enrichments for this candidate by calling answer_tool with `{ enrichments }`.
```

What this should teach:

> The research agent does not write a report. It fills the generated schema with cited facts.

### Result Builder Prompt

No prompt. This part is deterministic code.

```text
Group enrichments by candidate.
Use CRITERION enrichments to decide YES / NO / UNCLEAR.
Render non-CRITERION enrichments as columns.
Union citations for each row.
```

Workshop point:

> Once the model has committed typed state, the product should use normal code.

## Result Builder

The result builder is deterministic.

```ts
buildResults({
  schema,
  candidates,
  enrichments
}) -> ResultRow[]
```

Rules:

- group enrichments by `candidateId`
- decision precedence is `NO`, then `UNCLEAR`, then `YES`
- any `CRITERION` enrichment with `NO` makes the row `NO`
- otherwise, any `CRITERION` enrichment with `UNCLEAR` makes the row `UNCLEAR`
- otherwise, all `CRITERION` enrichments are `YES`, so the row is `YES`
- visible columns are rendered from non-`CRITERION` specs in `schema.enrichments`
- citations are the union of the row's enrichment citations

This part should not call an LLM.

Trace behavior:

- emit `agent_started` as `result-builder`
- emit `agent_completed` after result rows are appended to the run
- play the final ding in the frontend when `results_committed` arrives

## Pipeline

This is the live path. Snapshot mode returns a canned `RunResponse` without calling the live pipeline.

```ts
async function runPipeline(request: RunRequest): Promise<RunResponse> {
  const run = createEmptyRun(request.query);
  run.status = "running";
  const events: RunEvent[] = [];
  const emit = (input: TraceInput) => {
    const trace = createTrace(run.id, input);
    run.traces.push(trace);
    events.push({ type: "trace", trace });
    return trace;
  };

  const schema = await schemaAgent({
    query: request.query,
    onTrace: emit,
  });
  run.schema = schema;
  events.push({ type: "schema_committed", schema });

  const candidates = await prospectingAgent({
    query: request.query,
    schema,
    maxSearches: Math.min(request.maxSearches ?? 3, 4),
    maxCandidates: Math.min(request.maxCandidates ?? 6, 8),
    onTrace: emit,
  });
  run.candidates = candidates;
  events.push({ type: "candidates_committed", candidates });

  const enrichments = await researchCandidates({
    query: request.query,
    schema,
    candidates,
    concurrency: 3,
    onTrace: emit,
  });
  run.enrichments = enrichments;
  events.push({ type: "enrichments_committed", enrichments });

  emit({
    agent: "result-builder",
    type: "agent_started",
    message: "Building deterministic result rows.",
  });
  const results = buildResults({
    schema,
    candidates,
    enrichments,
  });
  run.results = results;
  emit({
    agent: "result-builder",
    type: "agent_completed",
    message: `Committed ${results.length} result rows.`,
  });
  events.push({ type: "results_committed", results });

  run.status = "completed";
  events.push({ type: "completed" });
  return { run, events };
}
```

The agents do not talk to each other directly. The pipeline passes typed state forward.
`onTrace` is the callback every agent/tool wrapper uses to append trace events to both `run.traces` and the returned event stream.
`researchCandidates` is orchestration code in `run-pipeline.ts`; it calls the Research Agent once per candidate with small concurrency.
The real handler wraps this live path in `try`/`catch`; on failure it sets `run.status = "failed"` and returns an `error` event with a sanitized message.

In the local version, the server returns a completed `RunResponse` and the frontend replays `events` with small delays. In the hosted version, the same event shape can stream over SSE as it happens.

## Run Events

The UI updates from events. Local mode can replay them from a completed `RunResponse`; hosted mode can stream the same event shape.

```ts
type RunEvent =
  | { type: "trace"; trace: TraceEvent }
  | { type: "schema_committed"; schema: GeneratedSchema }
  | { type: "candidates_committed"; candidates: Candidate[] }
  | { type: "enrichments_committed"; enrichments: Enrichment[] }
  | { type: "results_committed"; results: ResultRow[] }
  | { type: "completed" }
  | { type: "error"; message: string };
```

UI rule:

> Trace while running. Render when committed.

## API Design

Local first. Each checkpoint can expose the same route names, but checkpoint 1 has a smaller response shape.

```text
GET  /
GET  /api/config
POST /api/run
```

Use Express for these routes. API routes should return JSON for normal clients and HTML fragments for htmx requests where useful.

Checkpoint 3 also adds local polling routes:

```text
POST /runs
GET  /runs/:id
GET  /runs/:id/fragment
```

`POST /runs` creates an in-memory run and starts the pipeline in the background. `GET /runs/:id/fragment` returns the latest server-rendered run block; htmx polls it every 500ms while the run is active.

### POST /api/run

Checkpoint 1 request:

```ts
type StarterRunRequest = {
  query: string;
  mode: "live" | "snapshot";
  maxItems?: number;
};
```

Checkpoint 1 response:

```ts
type StarterRunResponse = {
  id: RunId;
  query: string;
  answer: StarterResearchAnswer;
  traces: TraceEvent[];
};
```

Final pipeline request:

```ts
type RunRequest = {
  query: string;
  mode: "live" | "snapshot";
  maxSearches?: number;
  maxCandidates?: number;
};
```

Final pipeline response:

```ts
type RunResponse = {
  run: Run;
  events: RunEvent[];
};
```

Hosted later:

```text
POST /api/runs
GET  /api/runs/:id
GET  /api/runs/:id/events
POST /api/runs/:id/cancel
```

Hosted guardrails:

- access code
- per-IP rate limit
- max candidates per run
- max active runs globally
- query length limit
- simple moderation before model/search calls

Local proves the architecture. Hosted adds abuse controls and durable progress updates.

## Frontend

One page. Show the run as state. Use htmx, not React.

Stack:

```text
Express route -> typed pipeline state -> server-rendered HTML -> htmx swap
```

Basic interaction:

```html
<form hx-post="/runs" hx-target="#run" hx-swap="outerHTML">
  ...
</form>

<section
  id="run"
  hx-get="/runs/{{id}}/fragment"
  hx-trigger="every 500ms"
  hx-swap="outerHTML"
>
  ...
</section>
```

When a run completes, the server returns the same `#run` section without the polling attributes. That stops polling naturally.

Sections:

- query box
- schema agent output: requested enrichments
- prospecting output: candidates and highlights
- enrichments: criterion decisions and field values
- results table
- row-level citation drawer, with field links when the enrichment already has them

Execution UX:

- htmx submits the query without a page reload
- htmx polls the active run fragment while the background pipeline is running
- while each agent runs, show its trace stream
- research-agent traces include `candidateId`, so the UI can render subrows under each candidate/result row
- when an `answer_tool` commits, render the committed object below that agent block
- when the deterministic result builder finishes, render the final table
- play a small "ding" when results are committed

Keep the ding subtle. It should feel like a worksheet finishing, not a casino machine.

Do not make this a chat UI. Chat hides the useful intermediate state. Do not add a frontend framework unless the demo becomes too complex for htmx.

## What Not To Share

Safe:

- this toy three-agent shape
- toy prompts
- Exa highlights
- Zod schema pattern
- `answer_tool` as a commit mechanism
- runtime validation idea
- workshop-sized implementation choices

Do not share:

- production Websets prompts
- exact internal evals
- model routing or fallback strategy
- ranking/reranking details
- customer-specific workflows
- production Websets backend architecture
- production workflow, queue, retry, dedup, or feedback-loop details

This is good workshop alpha, not company-secret alpha.

## Slide Draft

This reconciles the raw May 14 deck with the current repo shape.
Arc: setup -> product demo -> Exa/search framing -> agent ladder -> research UX -> architecture pattern -> production delta -> CTA.
Keep the casual workshop voice. Each slide should have one job.
`Intent` is planning text, not necessarily visible slide text.

[SLIDE 1]
building a research agent w/ Exa

Intent: establish the premise, make the room scan the QR, and name the thesis immediately.
Diagram/visual: title on left, QR on right, poster image or final-table screenshot in the corner.

- or: let's build a knock-off Exa Websets
- QR code for slides + repo
- thesis: the interesting jump is blob text -> inspectable research state
- 90-minute goal: turn web search into a structured, cited research product
- [VISUAL PLACEHOLDER: QR code + poster image]

[SLIDE 2]
how this workshop works + freebies

Intent: lower pressure, set expectations, and get keys/codes/links out of the way early.

- this is demo-driven, not a typing-speed workshop
- we have checkpoints, so you can fall behind and rejoin
- clone the repo if you want to run alongside
- live mode needs `OPENAI_API_KEY` and `EXA_API_KEY`
- access code: `EXA_AI_ENGINEER_WORKSHOP`
- Exa API credits: `<EXA_100_DOLLARS>`
- slides + repo: `http://bit.ly/4tB6u9k`
- snapshot mode exists for the demo fallback
- [PLACEHOLDER: repo QR + final credit code values]

[SLIDE 3]
whoami / why Exa cares

Intent: introduce yourself and connect Exa's mission to agentic search before the first demo.

- Exa is building perfect search for AI
- Google is pretty good for humans, but what about agents?
- agents need search they can call, parse, cite, and compose
- I'm Conrad, I mostly hack on Exa Websets
- usually based in SF, currently back in Singapore for AI Engineer
- conrad@exa.ai / conradsoon@gmail.com
- [VISUAL PLACEHOLDER: tiny Exa/Websets logo or personal photo]

[SLIDE 4]
demo first

Intent: show the audience the end state before explaining internals.
Diagram/visual: full-screen screenshot or live view of checkpoint 02; annotate only traces, structured output, citations, and rendered UI.

- query goes in
- trace shows what the agent is doing
- `reason` explains why a search happened
- highlights give compact context to the model
- structured output lands as a typed object
- citations prove the important claims
- the UI renders research state instead of blob text
- small ding at the end
- [DEMO PLACEHOLDER: checkpoint 02 live or snapshot run]
- [VISUAL PLACEHOLDER: screenshot / short screen recording of final run]

[SLIDE 5]
what we're building

Intent: make the artifact concrete before the conceptual ladder starts.
Optional visual: small three-step artifact diagram: `blob text -> cited items -> scalable research state`.

- input: "find LLM observability platforms with self-hosting support"
- output: a structured, cited research product
- checkpoint 1: terminal agent ladder
- checkpoint 2: frontend research UI
- checkpoint 3: architecture pattern + take-home code
- Zod schemas are the contract at each model boundary
- not production Websets internals
- a pattern you can reuse for your own research products

[SLIDE 6]
AI Engineer Hello World

Intent: meet the audience where they are and introduce the ladder.
Diagram/visual: vertical ladder with four rungs: Chatbot, RAG/tool agent, Research agent, Multi-agent/Websets.

- Chatbot: can you call an OpenAI-compatible API?
- RAG / tool agent: can you let the model search over a corpus or the web?
- Research agent: can you combine tool calls with structured outputs?
- Multi-agent / Websets: can you persist state and coordinate steps reliably?
- the default UX is still usually chat or blob text
- can we do better than blob-of-text?

[SLIDE 7]
what is an agent, actually?

Intent: demystify agents by showing the research-agent prompt/tool shape and labeling the parts.
Diagram/visual: annotated prompt block with colored labels: `GUIDANCE`, `TOOL CALLS`, `EXAMPLES`, `CHANGING TEXT`, `OUTPUT CONTRACT`.

- the four beats: `GUIDANCE`, `TOOL CALLS`, `EXAMPLES`, `CHANGING TEXT`
- `GUIDANCE`: role, rules, what not to invent
- `TOOL CALL`: `search_tool({ query, reason })`
- `EXAMPLES`: what good items / citations look like
- `CHANGING TEXT`: the user's query and returned search context
- `OUTPUT CONTRACT`: `answer_tool({ items })`
- loop: read changing text -> call tool -> observe result -> produce typed output
- product question: what object crosses from model-land into app-land?
- [VISUAL PLACEHOLDER: annotated prompt screenshot with colored labels]

[SLIDE 8]
what we use to build agents

Intent: connect the abstract agent pieces to concrete libraries/tools without turning this into a framework survey.
Diagram/visual: mapping table from agent piece to tool: model call -> Vercel AI SDK, web context -> Exa/highlights, contracts -> Zod, orchestration -> TS functions/LangGraph-style graph, UI -> Express/htmx.

- Exa search: web observation for agents
- highlights: token-efficient search context
- Vercel AI SDK: `generateText`, `tool(...)`, `inputSchema`, `stopWhen`
- Zod: schemas for tool inputs and answer outputs
- LangGraph-style orchestration: useful when the workflow becomes stateful or graph-shaped
- TypeScript functions first: easiest way to teach the core loop
- Express + htmx: tiny demo UI without frontend ceremony
- production Websets has more systems; this workshop teaches the shape, not the full stack
- [CODE PLACEHOLDER: checkpoint 01 `shared.ts` + `03-research-agent-citations.ts`]

[SLIDE 9]
the real jump

Intent: state the main thesis after the audience has seen the ladder.
Diagram/visual: before/after split: left is one chat bubble, right is table + traces + citation drawer.

- the interesting jump is not chatbot -> agent
- the interesting jump is blob text -> inspectable research state
- research wants rows, fields, criteria, and citations
- schemas say what shape the product is allowed to accept
- humble table + bullet points are underrated
- chat hides the intermediate state
- a run page can show what happened and why

[SLIDE 10]
workshop roadmap

Intent: orient the room before the checkpoint walkthroughs.
Optional visual: 90-minute timeline with three checkpoint blocks.

- checkpoint 1: agent ladder
- checkpoint 2: UX of a research agent
- checkpoint 3: architecture pattern, left to the viewer
- 0-10: product demo first
- 10-30: terminal live-coding ladder
- 30-55: UX of a research agent
- 55-75: architecture diagram + take-home code walkthrough
- 75-80: summary, hiring, questions

[SLIDE 11]
checkpoint 1: agent ladder

Intent: make the only real live-coding section feel small and safe.
Diagram/visual: three-row ladder showing what gets added each time.

- only real live-coding section
- `chatbot()` -> model call -> blob text
- `researchTextAgent()` -> `search_tool` -> researched blob text
- `researchCitationsAgent()` -> `answer_tool({ items })` -> cited items
- use the four-beat structure to read each file
- `chatbot()`: guidance + changing text
- `researchTextAgent()`: guidance + changing text + tool call
- `researchCitationsAgent()`: guidance + changing text + tool call + output contract
- point at the system prompt, tools, examples, and output schema
- `SearchToolInputSchema` types what the model can call
- `AnswerToolInputSchema` types what the model can return
- stage move: swap which function runs at the bottom
- maybe fill one tiny line, then run
- lesson: tool calls improve the agent; structured items improve the product
- [CODE PLACEHOLDER: `src/01-chatbot.ts`, `src/02-research-agent-text.ts`, `src/03-research-agent-citations.ts`]

[SLIDE 12]
checkpoint 2: UX of a research agent

Intent: show the first product jump: structured research becomes a UI that is not just chat with a longer answer.
Diagram/visual: split screen. Left: blob-of-text chat answer. Right: table-shaped research product with traces + citation drawer.

- goal: imagine alternative research UXes beyond "blob of text with chat"
- Exa thinks tables are super cool
- Websets is basically a table for agentic research
- `search.exa.ai` is also a table-shaped search product
- tables give research a place for rows, fields, evidence, and decisions
- turn structured state into a frontend product
- `thinking_tool({ stage, note })`
- `search_tool({ query, reason })`
- `answer_tool({ prospectus })`
- Zod parses the prospectus before the UI trusts it
- render company summary, products, users/customers, and news
- citation links prove the facts
- lesson: better UX than blob text is typed state plus evidence plus a surface you can scan
- [DEMO PLACEHOLDER: checkpoint 02 company prospectus trace]
- [VISUAL PLACEHOLDER: table + citation drawer screenshot]

[SLIDE 13]
reason, highlights, citations

Intent: separate interpretability from evidence so the audience does not overtrust `reason`.
Diagram/visual: three-column comparison: Reason = why, Highlights = context, Citations = proof.

- `search_tool.reason`: why the agent is searching
- row `reason`: why this candidate got this decision
- highlights: compact evidence the model reads
- citation: the source that proves the fact
- traces explain execution
- citations prove rows
- reason is interpretability, not evidence

[SLIDE 14]
checkpoint 3: architecture pattern

Intent: show where the checkpoint 02 product goes next without live-coding or over-explaining internal Websets details.
Diagram/visual: pipeline diagram with typed boundaries. Use this as the slide's main visual.

```text
User query
   |
   v
Schema / criteria
   |
   v
Candidate search
   |  Exa search + highlights + reason
   v
Candidate drafts
   |
   v
Enrichment research
   |  more search + citations
   v
Typed result rows
   |
   v
Deterministic renderer
   |
   v
Run page: traces + citations + final table
```

- checkpoint 03 is the take-home version, not the live-coding part
- each box can be a model call, a tool call, or normal TypeScript
- Schema step decides what the product is trying to collect
- Candidate search finds possible rows
- Enrichment research fills fields and attaches citations
- Result Builder turns model drafts into app-owned rows
- static Zod schemas validate object shape
- runtime checks validate dynamic schema obedience
- lesson: multi-agent is not the point; typed research state is the point
- [TAKE-HOME PLACEHOLDER: checkpoint 03 code link, not live walkthrough]

[SLIDE 15]
patterns for actual agent software

Intent: turn the demo into reusable engineering advice.
Diagram/visual: checklist or boundary diagram: model output -> Zod parse -> normalized app state -> deterministic renderer.

- use Zod for tool inputs and answer outputs
- validate before rendering
- normalize model drafts into app-owned objects
- keep traces separate from evidence
- use citations as receipts
- use normal code after typed model output exists
- snapshot mode saves demos
- scaling this adds queues, retries, evals, monitoring, and cost controls
- this is a demo-shaped system, not production Websets internals

[SLIDE 16]
why join Exa?

Intent: hiring CTA with a three-beat structure: product agents, search scale, and new search domains.

- beat 1: product engineering
- this workshop is mostly product-engineer-shaped: agents, schemas, UX, and product state
- how do you make AI products that are useful, inspectable, and not just chat?
- even writing the right metrics is interesting :)
- beat 2: search infrastructure
- the web is messy, huge, adversarial, and constantly changing
- how do you crawl `XXB` URLs a day?
- how do you embed all of them?
- how do you build a vector database that supports `XXXB` items?
- how do you retrieve the right items from that many candidates?
- we train our own models for retrieval, ranking, and agentic search quality
- beat 3: search beyond webpages
- how do you make a search engine search over things that are not just the web?
- places, music, people, companies, products, papers, code, datasets
- what does relevance mean when the result is an entity, not a document?
- if any of that sounds fun, come talk to us
- hiring in SF, Singapore, and Zurich
- we sponsor visas
- I'm usually based out of SF, but flew back in to visit friends and family
- [PLACEHOLDER: hiring QR / careers link]

[SLIDE 17]
summary + contact

Intent: leave the room with one memorable thesis and the links.
Optional visual: large final thesis + QR code.

- these are the building blocks we use at Exa to build agentic products
- prompt engineering tells the model what good work looks like
- tools let the model observe and act
- schemas turn model output into product state
- Exa search is a strong web observation tool for agents
- highlights are token-efficient context: the model can do useful research with about 400 characters per result
- `reason` gives observability into why the agent searched
- citations prove the claims the product shows
- as AI engineers, blob-of-text is lazy
- can we strive for better UX?
- a research assistant writes an answer; a research product creates a dataset
- Conrad Soon
- conrad@exa.ai
- conradsoon@gmail.com
- linkedin.com/in/conradsoon
- Exa is hiring in SF, Singapore, and Zurich
- QR code for slides, repo, and credits
- [VISUAL PLACEHOLDER: QR code repeated large]

### Live Coding Plan

Do not live-build the whole app. Live-run the checkpoints and make tiny edits that teach one idea each.

- Checkpoint 1 live edit: swap which function runs, then run the chatbot, research-text, and research-citations scripts.
- Checkpoint 1 live edit: fill one tiny missing line in a model call or tool schema if you want a live-coding moment.
- Checkpoint 2 live edit: toggle highlights off, run once, and show the weaker evidence shape.
- Checkpoint 2 live edit: toggle highlights back on, run again, and show compact evidence feeding the rows.
- Checkpoint 2 speaking point: `reason` explains why the tool call exists; citations prove facts.
- Checkpoint 3 walkthrough: do not live-code it; show the architecture diagram and point to the take-home implementation.
- Checkpoint 3 speaking point: once 02 works, the next step is splitting typed state into schema, candidate, enrichment, and result boundaries.

Best line:

> Live-run, don't live-build.

### Commands To Call

Run these from `personal/conrad/ai-engineer-2026-research-agent/research-table-workshop`.

Before the talk:

```bash
pnpm install
pnpm typecheck
pnpm smoke:snapshot
```

Live mode env:

```bash
export OPENAI_API_KEY="..."
export EXA_API_KEY="..."
```

Checkpoint 1 terminal ladder:

```bash
pnpm --filter @research-table/01-agent-ladder chatbot
pnpm --filter @research-table/01-agent-ladder research-text
pnpm --filter @research-table/01-agent-ladder research-citations
```

Checkpoint 2 product UI:

```bash
pnpm dev:02
```

Open `http://localhost:3002`.

Checkpoint 3 take-home architecture UI, only if there is time:

```bash
pnpm dev:03
```

Open `http://localhost:3003`.

Full live smoke test, before the room arrives:

```bash
pnpm smoke:live
```

### Demo Version / What To Show

Canonical demo path: show checkpoint 1 and checkpoint 2 live; keep checkpoint 3 as architecture plus take-home code.

- Slide 4 demo first: open checkpoint 2 at `http://localhost:3002`, run the default query, and show the trace, `reason`, structured prospectus, citations, and rendered UI.
- Checkpoint 1: show three terminal runs. First blob text, then search tool calls, then cited structured items. The audience should see the ladder adding one capability at a time.
- Checkpoint 2: show that structured output can become a table/product surface instead of another chat response. Emphasize Websets and `search.exa.ai` as Exa's table-shaped product taste.
- Checkpoint 2 live toggle: if you want one tiny live edit, toggle highlights off/on and compare evidence quality.
- Checkpoint 3: show the architecture diagram, not the implementation. Say the code is in the repo for people who want to go deeper.
- Fallback: use snapshot/screenshots for the product demo if live API calls are slow or flaky.

### Movement / Dedup Notes

- Setup, keys, links, credits, and fallback mode are merged into Slide 2.
- The old demo placeholder is now Slide 4 with concrete demo beats.
- Duplicate workshop-goals content is split across Slide 5's artifact overview and Slide 10's roadmap.
- The unfinished Exa/search motivation is completed in Slide 3.
- The AI Engineer ladder owns Slide 6, and the main thesis owns Slide 9.
- The agent-anatomy thoughts are completed in Slide 7.
- The "Vercel AI SDK is pretty good" thought now has a concrete stack role in Slide 8.
- The old empty slide is gone; the roadmap is Slide 10.
- The old "checkpoint 1: multi agents?" idea is corrected to Slide 11's terminal agent ladder.
- Vague production-pattern content is now Slide 15's reusable agent-software patterns.
- Checkpoint 03 is now framed as architecture plus take-home code, not a live demo of internals.
- Hiring is Slide 16; summary/contact is Slide 17.
