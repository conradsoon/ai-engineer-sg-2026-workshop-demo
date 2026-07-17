# Workshop Delivery Package: 60-70 Minutes

This is the canonical file to use when rehearsing and delivering the workshop.

Use this instead of trying to reconcile the older rough files:

- `workshop-full-script-60min.md`
- `workshop-script-60min.md`
- `workshop-runbook-60min.md`

Those are useful drafts. This file is the locked delivery path.

## Core Promise

By the end, the audience should understand one reusable pattern:

```text
model call -> search tool -> structured cited output -> product state -> inspectable UI
```

Main thesis:

```text
The interesting jump is blob text to inspectable research state.
```

Secondary thesis:

```text
Tools make the model more capable. Schemas make the product more usable.
```

Do not try to teach all of agent engineering. Teach this one pattern extremely clearly.

## What You Are Actually Demoing

You are demoing a progression:

1. **Checkpoint 1: terminal ladder**
   - Plain chatbot.
   - Search-backed blob text.
   - Structured cited items.

2. **Checkpoint 2: main product demo**
   - One research agent.
   - Public trace.
   - Exa highlighted search results.
   - `answer_tool` payload.
   - Zod validation.
   - Rendered company prospectus with citations.

3. **Checkpoint 3: architecture preview**
   - Schema stage.
   - Candidate search stage.
   - Enrichment/research stage.
   - Deterministic result table.
   - This is the take-home / mini-Websets-shaped code, not the main live-coding section.

You are not demoing:

- Full production Websets internals.
- A complete from-scratch live build.
- A framework survey.
- A perfect multi-agent system.

## Preflight: Before People Arrive

Run from repo root:

```bash
cd /Users/conradsoon/dev/ai-engineer-sg-2026-workshop-demo
pnpm install
pnpm typecheck
pnpm smoke:snapshot
```

If you want live confidence, also run:

```bash
pnpm --filter @research-table/01-agent-ladder smoke:live
pnpm --filter @research-table/02-research-agent-ux smoke:live
pnpm --filter @research-table/03-fake-websets smoke:live
```

Keep these servers open in two terminals:

```bash
pnpm dev:02
```

```bash
pnpm dev:03
```

Open these browser tabs:

- Slides / QR.
- Real Websets demo if stable.
- `http://localhost:3002`
- `http://localhost:3003`
- `http://localhost:3002/api/config`
- `http://localhost:3003/api/config`

Open these code files in your editor:

- `checkpoints/01-agent-ladder/src/00-exa-js.ts`
- `checkpoints/01-agent-ladder/src/01-chatbot.ts`
- `checkpoints/01-agent-ladder/src/02-research-agent-text.ts`
- `checkpoints/01-agent-ladder/src/03-research-agent-citations.ts`
- `checkpoints/01-agent-ladder/src/shared.ts`
- `checkpoints/02-research-agent-ux/src/product-research.ts`
- `checkpoints/02-research-agent-ux/src/product-schemas.ts`
- `checkpoints/02-research-agent-ux/src/ui/render-product.ts`
- `checkpoints/03-fake-websets/src/lib/run-pipeline.ts`
- `checkpoints/03-fake-websets/src/lib/schemas.ts`

Terminal commands for checkpoint 1:

```bash
pnpm --filter @research-table/01-agent-ladder exa-js
pnpm --filter @research-table/01-agent-ladder chatbot
pnpm --filter @research-table/01-agent-ladder research-text
pnpm --filter @research-table/01-agent-ladder research-citations
```

Checkpoint 3 snapshot fallback:

```bash
curl -s -X POST http://localhost:3003/api/run \
  -H 'content-type: application/json' \
  -d '{"query":"Find search API providers for AI products that offer web search, content retrieval, and developer-friendly integration.","mode":"snapshot","maxCandidates":3,"maxSearches":2}'
```

## Locked 60-Minute Timing

| Time | Segment | Goal |
| --- | --- | --- |
| 0-4 | Setup | Set expectations. Repo, keys, checkpoints. |
| 4-9 | Why Exa cares | Search for agents, not only humans. |
| 9-16 | Final target | Show Websets or checkpoint 3 to establish the destination. |
| 16-22 | AI engineer ladder | Chatbot -> tool/RAG -> structured research -> table/multi-stage. |
| 22-29 | Agent anatomy | Prompt + tools + schemas. Walk the system prompt slowly. |
| 29-42 | Checkpoint 1 | Terminal ladder, three commands, one lesson per command. |
| 42-55 | Checkpoint 2 | Main product UI and code/schema walkthrough. |
| 55-60 | Checkpoint 3 + close | Architecture preview, production gaps, CTA. |

## Minute-By-Minute Cue Sheet

Use this if you need a literal clock to follow. The detailed words are in the script sections below; this table tells you where your attention should be each minute.

| Minute | Screen | Say / Do |
| --- | --- | --- |
| 0 | Title slide | Start. "This is demo-driven, not a typing-speed workshop." |
| 1 | Title slide / QR | Point at repo, slides, keys, checkpoints. |
| 2 | Title slide | State the reusable pattern: model call -> search -> structured output -> UI. |
| 3 | Title slide | Main thesis: blob text -> inspectable research state. |
| 4 | Whoami slide | Start Exa framing: search built for humans vs agents. |
| 5 | Whoami slide | Examples: coding agents, finance agents, research agents. |
| 6 | Whoami slide | Explain why agents need parseable search responses. |
| 7 | Whoami slide | Define highlights as compact evidence. |
| 8 | Whoami slide | Define citations as user-facing receipts. |
| 9 | Websets or `localhost:3003` | Show final target before code. |
| 10 | Final target UI | Point at rows: output is a dataset, not one answer. |
| 11 | Final target UI | Point at fields/evidence/decisions. |
| 12 | Final target UI | Explain research as accumulation and comparison. |
| 13 | Final target UI | Explain four stages: schema, candidates, enrichment, result table. |
| 14 | Final target UI | Ask quick show-of-hands on tool-calling agents. |
| 15 | Final target UI | Line: "The agent is not the product..." |
| 16 | AI engineer ladder slide | Start ladder: chatbot. |
| 17 | AI engineer ladder slide | RAG/tool agent: model can observe the web. |
| 18 | AI engineer ladder slide | Structured research agent: output becomes parseable. |
| 19 | AI engineer ladder slide | Multi-stage/Websets: persisted typed state. |
| 20 | AI engineer ladder slide | Explain state becoming more explicit at each rung. |
| 21 | AI engineer ladder slide | Transition to agent anatomy. |
| 22 | Agent prompt slide | Define agent as prompt + tools + schemas. |
| 23 | Agent prompt slide | Walk `GUIDANCE`: role and rules. |
| 24 | Agent prompt slide | Walk rules: search first, do not invent, cite claims. |
| 25 | Agent prompt slide | Walk tools: thinking, search, answer. |
| 26 | Agent prompt slide | Walk examples: show the model good citation shape. |
| 27 | Agent prompt slide | Walk output contract: finish with `answer_tool`. |
| 28 | Agent prompt slide | Key question: what object crosses into app-land? |
| 29 | `00-exa-js.ts` | Open file. Point at raw `exa.search(...)` with `contents: { highlights: true }`. |
| 30 | Terminal | Run `pnpm --filter @research-table/01-agent-ladder exa-js`; show highlighted web results before any LLM. |
| 31 | `01-chatbot.ts` | Run `chatbot`; point at `generateText`, model, prompt, blob text. |
| 32 | Terminal / code | While running: no tools, no evidence, no output contract. |
| 33 | `02-research-agent-text.ts` | Open file. Point at `search_tool`. |
| 34 | `shared.ts` / Terminal | Point at `SearchToolInputSchema`, then run `research-text`. |
| 35 | Terminal / code | While running: search makes the model current, output is still prose. |
| 36 | `03-research-agent-citations.ts` | Open file. Point at `answer_tool`. |
| 37 | `shared.ts` | Point at `CitationSchema`, `ResearchItemSchema`, `AnswerToolInputSchema`. |
| 38 | Terminal | Run `pnpm --filter @research-table/01-agent-ladder research-citations`. |
| 39 | Terminal / code | While running: commit structured payload, parse, validate. |
| 40 | Terminal | Point at structured items and citations in output. |
| 41 | Terminal | Recap checkpoint 1: Exa search primitive -> model call -> search tool -> structured cited output. |
| 42 | `localhost:3002` | Transition: checkpoint 1 taught mechanics; checkpoint 2 turns mechanics into UX. Start default query. |
| 43 | `localhost:3002` | Point at trace; long-running agents need visible state. |
| 44 | `localhost:3002` | Point at `thinking_tool`; public status, not hidden reasoning. |
| 45 | `localhost:3002` | Point at `search_tool.reason`; reason explains move. |
| 46 | `localhost:3002` | Open search tool response; highlights are compact evidence. |
| 47 | `product-research.ts` | Point at highlight compaction and Exa search. |
| 48 | `localhost:3002` | Point at `answer_tool Payload`; this is the app boundary. |
| 49 | `product-schemas.ts` | Point at `CompanyProspectusSchema` and nested citations. |
| 50 | `product-research.ts` | Point at `ProspectusAnswerSchema.parse`. |
| 51 | `product-research.ts` | Point at validation trace and committed answer. |
| 52 | `localhost:3002` | Point at rendered prospectus sections. |
| 53 | `render-product.ts` | If useful, point at trace, payload, citations, cards. |
| 54 | `localhost:3002` | Line: "A research assistant writes an answer..." |
| 55 | `localhost:3003` | Transition: checkpoint 2 researched one object; checkpoint 3 researches many rows into a table. |
| 56 | `localhost:3003` | Point at Schema Agent: decides columns / criteria for the table. |
| 57 | `localhost:3003` | Point at Prospecting Agent: finds candidate rows. |
| 58 | `localhost:3003` | Point at Research Agent and Result Builder: fills cells with citations, then normal code builds rows. |
| 59 | `run-pipeline.ts` | Point at actual code path: schema -> candidates -> enrichments -> results. |
| 60 | Closing slide | Production gaps, repeat thesis, hiring CTA, questions. |

## 70-Minute Expansion

If the slot really wants 70 minutes, use this:

| Time | Segment | Add |
| --- | --- | --- |
| 0-5 | Setup | Ask who is running along. |
| 5-11 | Exa framing | Spend more time on search result shape: links vs highlights vs citations. |
| 11-19 | Final target | Show real Websets and checkpoint 3, not just one. |
| 19-26 | AI engineer ladder | Ask show-of-hands about tool-calling and structured outputs. |
| 26-34 | Agent anatomy | Spend more time on output contract and examples. |
| 34-49 | Checkpoint 1 | Let all three terminal runs breathe. |
| 49-64 | Checkpoint 2 | Read `product-research.ts` and `product-schemas.ts` more slowly. |
| 64-70 | Checkpoint 3 + close | Add production gaps and evals. |

If you are nervous about running short, default to the 70-minute expansion mentally and cut back live.

## Script: 0-4 Setup

Slide: title / QR / repo.

Say:

> "Okay, we are going to get started. This is a demo-driven workshop. I am not going to live-code a whole app from zero, because that mostly teaches everyone how fast I can type."

> "Instead, the repo is split into checkpoints. If you want to run along, use the README. Live mode needs `OPENAI_API_KEY` and `EXA_API_KEY`. If you do not want to set that up right now, that is completely fine. The checkpoints are mainly there so you can come back to the code later."

> "The goal today is not to memorize this exact repo. The goal is to understand a pattern you can reuse: start with a model call, give it search, force it to return structured cited output, and then build a product UI around that state."

Pause.

> "The main thesis is: the interesting jump is not chatbot to agent. The interesting jump is blob text to inspectable research state."

If you need another 30 seconds:

> "When I say research agent today, I do not just mean 'LLM writes a report.' I mean something that produces state a product can render, inspect, retry, and cite."

Transition:

> "Before the code, I want to explain why Exa cares about this."

## Script: 4-9 Why Exa Cares

Slide: whoami / Exa.

Say:

> "Exa is building search for AI. The simple version is: search has historically been built for humans. You type a query, scan links, click around, and decide what to trust."

> "But more and more search requests are going to be made by models and agents. A coding agent needs to search docs or GitHub. A finance agent might search filings. A sales agent might search companies and people. A research agent needs to search the live web."

> "That changes what good search looks like. A human can look at ten blue links and decide what to open. A model needs a structured response: title, URL, useful content, maybe metadata, and ideally citations that the product can show to the user."

Pause.

> "That is why you will see highlights and citations throughout this workshop. Highlights are compact web evidence for the model. Citations are receipts for the user."

Padding if ahead:

> "A common failure mode in agent products is that the final answer sounds confident because it is well-written. But a well-written answer is not the same as a grounded answer. The product needs to preserve the evidence path."

> "Search gives the model a way to see the live web. The schema gives the app a way to decide what it accepts from the model. The citations give the user a way to inspect the claim."

Transition:

> "Now let me show the product shape that motivates the rest of the workshop."

## Script: 9-16 Final Target

Open real Websets if stable. Otherwise open `http://localhost:3003`.

If using real Websets, show the Singapore AI engineer search.

Say:

> "This is the kind of product shape we are building toward. Not this exact production system, and not the full internals, but the shape."

Point at rows.

> "The output is not one big answer. It is a set of rows. Each row is a candidate. Each candidate can be judged, enriched, cited, filtered, and inspected."

Point at evidence, reasoning, or row details if visible.

> "This matters because research is often not a single answer. Research is accumulation. You collect entities, compare them, fill fields, and decide whether they match criteria."

If showing checkpoint 3:

> "This local checkpoint is a tiny version of that idea. The query is: find search API providers for AI products. The system turns that into schema, candidates, enrichments, and a final table."

Explain the stages:

> "There are four stages here. First, decide what columns or criteria the table should have. Second, find candidate rows. Third, research each candidate and attach citations. Fourth, build a deterministic final table."

Pause on the UI.

> "The important thing is that every stage creates state. Not just prose. State."

Audience calibration:

> "Quick show of hands: how many of you have built a tool-calling agent before?"

Then say:

> "Okay. If you have, the early checkpoint will look simple, but pay attention to the output contract. If you have not, checkpoint 1 is the core loop in the smallest form."

Key line:

> "The agent is not the product. The product is the inspectable state around it."

Transition:

> "Now I am going to back up and build toward this from the smallest possible agent."

## Script: 16-22 AI Engineer Ladder

Slide: AI engineer's hello world.

Say:

> "I think of the AI engineer hello world as a ladder of four projects."

Point at chatbot.

> "First is the chatbot. Can you call an OpenAI-compatible API and get text back? This is where a lot of people start, and it is honestly still useful."

Point at RAG/tool agent.

> "Second is the tool or RAG agent. Can the model call something outside itself? For this workshop, the tool is web search. This is how the model gets current context."

Point at research agent.

> "Third is the structured research agent. This is where it stops being only a nice answer and starts becoming something your app can parse. Tool calls plus structured outputs."

Point at multi-agent/Websets.

> "Fourth is the Websets-shaped version. Multiple stages, maybe multiple agents, persisted state, retries, tables, citations, and normal product workflows."

Pause.

> "The trap is to think the ladder is about making the model more magical. I think it is more useful to see it as making the state more explicit."

Padding:

> "A chatbot has almost no durable state. A RAG answer has observations, but often hides them. A structured research agent has an object. A multi-stage research product has a run: schema, candidates, enrichments, results, traces, errors."

> "That is what makes it debuggable. That is what makes it a product instead of a demo."

Transition:

> "So what is an agent, mechanically?"

## Script: 22-29 Agent Anatomy

Slide: long system prompt from `workshop-slides.md`.

Say:

> "For this workshop, I want to define agent in a boring way: prompt plus tools plus schemas."

Point at `GUIDANCE`.

> "Guidance tells the model what job it has. In this example: you are a company research agent that writes a compact prospectus."

Point at rules.

> "The rules are not there to be fancy. They are there because vague agents create vague products. Search before answering. Do not invent facts. Use null when evidence is missing. Every important claim needs citations."

Point at `TOOLS AVAILABLE`.

> "Tools are the actions or observations available to the model. Here we have a thinking tool, a search tool, and an answer tool."

Say this carefully:

> "The thinking tool is public status. The search tool observes the web. The answer tool commits the final object."

Point at examples.

> "Examples show the model the shape of good work. This is underrated. If you want citations to look a certain way, show the model what a good cited item looks like."

Point at output contract.

> "The output contract is the boundary. It says: do not end with random prose. Finish by calling `answer_tool` with a prospectus object. Then the app validates that object."

Pause.

> "This is the product question I want you to keep in your head: what object crosses from model-land into app-land?"

Padding:

> "If the object is just a string, your product is probably going to look like chat. If the object is a list of cited items, you can render cards. If the object is rows and columns, you can render a table. The schema shapes the product."

Transition:

> "Now let us make this concrete in checkpoint 1."

## Script: 29-42 Checkpoint 1

Goal: teach one new capability per command.

### 29-31 Raw Exa SDK Search

Open `checkpoints/01-agent-ladder/src/00-exa-js.ts`.

Point at:

- `new Exa(apiKey)`.
- `exa.search(...)`.
- `contents: { highlights: true }`.
- The result mapping into `title`, `url`, and `highlights`.

Say:

> "Before we make an agent, I want to show the search primitive by itself. This is just `exa-js`: create a client, call `exa.search`, and ask for highlights."

Run:

```bash
pnpm --filter @research-table/01-agent-ladder exa-js
```

While it runs:

> "No LLM is involved yet. This is just web search returning compact evidence. The agent version later is basically the model deciding when and how to call this."

After output:

> "These highlights are the thing we will pass to the model. Instead of dumping full webpages into context, we give it compact excerpts that are relevant to the query."

### 31-33 Plain Chatbot

Open `checkpoints/01-agent-ladder/src/01-chatbot.ts`.

Point at:

- Line 7: `generateText`.
- Line 8: `model()`.
- Line 9: the prompt.
- Line 11: printing blob text.

Say:

> "This file is intentionally tiny. It calls `generateText`, passes a model and a prompt, and prints the result."

Run:

```bash
pnpm --filter @research-table/01-agent-ladder chatbot
```

While it runs:

> "This is the simplest useful version of an AI app. It is useful because the model can answer. But there are three things missing: no external observation, no evidence, and no output contract."

After output:

> "So we get text. Maybe it is decent. Maybe it is outdated. Maybe it is formatted one way this time and another way next time. If all you want is a chat answer, fine. If you want to build software on top of it, this is shaky."

Key line:

> "Blob text is easy to generate and hard to build on."

### 33-37 Search-Backed Blob Text

Open `checkpoints/01-agent-ladder/src/02-research-agent-text.ts`.

Point at:

- Lines 17-18: the system prompt says to call search first and answer in prose.
- Lines 20-26: `search_tool`.
- Lines 28-30: forced first search step and stop condition.

Say:

> "Now we add the first real agent move: a tool."

Point at `tools`.

> "The tool is `search_tool`. It has a description, it has a strict input schema, and it has an execute function."

Open `checkpoints/01-agent-ladder/src/shared.ts`.

Point at:

- Lines 49-52: `SearchToolInputSchema`.
- Lines 116-145: `searchTool` calling Exa with highlights.

Say:

> "The model can call this with a query and a reason. That reason is not evidence, but it is useful observability."

Run:

```bash
pnpm --filter @research-table/01-agent-ladder research-text
```

While it runs:

> "Now the model can search the web before answering. This is the difference between relying only on training data and letting the model observe something current."

> "For company research, news, APIs, technical docs, and basically anything changing quickly, this matters a lot."

After output:

> "This answer is now grounded in search results, so it is probably better. But notice the limitation: the final answer is still just text."

Say:

> "If I run this several times, I might get bullets, paragraphs, a markdown table, citations in a different style, or no citations. That is annoying if the downstream consumer is a human. It is worse if the downstream consumer is software."

Key line:

> "Search makes the model smarter. It does not automatically make the output product-shaped."

### 37-42 Structured Cited Items

Open `checkpoints/01-agent-ladder/src/03-research-agent-citations.ts`.

Point at:

- Lines 25-27: system prompt and user prompt demand structured cited items.
- Lines 29-34: search tool still exists.
- Lines 35-45: `answer_tool`.
- Lines 48-52: first search, then answer tool.
- Lines 55-60: fail if no committed items, then print structured items.

Say:

> "Now we add the important tool: `answer_tool`."

> "This tool is not for observing the world. It is for committing the result. The model has to call it with structured cited items."

Open `checkpoints/01-agent-ladder/src/shared.ts`.

Point at:

- Lines 19-23: `CitationSchema`.
- Lines 31-36: `ResearchItemSchema`.
- Lines 45-47: `AnswerToolInputSchema`.

Say:

> "Each item needs a name, URL, summary, and citations. This is small, but it changes the nature of the output."

Run:

```bash
pnpm --filter @research-table/01-agent-ladder research-citations
```

While it runs:

> "This is the core trick. We are not asking the model to write something that looks structured. We are asking it to call a tool with a structured payload. Then the app parses it."

> "If the object passes validation, we can use it. If it fails, we can retry, log, or show an error. That is a real software boundary."

After output:

> "Now the terminal output is still not beautiful, but it is structured. And structured ugly is much better than beautiful prose when you are building a product."

Recap:

> "Checkpoint 1 added one capability at a time. First, raw Exa search. Second, model call. Third, search tool. Fourth, answer tool with structured cited output."

> "That is basically the whole workshop in miniature."

Key line:

> "Tools make the model more capable. Schemas make the product more usable."

Transition:

> "Checkpoint 1 proves the mechanics in the terminal. The model can search, and it can commit structured cited items. Checkpoint 2 asks the product question: once we have that structured state, what UX can we build around it?"

> "So the jump from checkpoint 1 to checkpoint 2 is: terminal agent mechanics -> inspectable product UI."

## Script: 42-55 Checkpoint 2

Open `http://localhost:3002`.

Run the default query:

```text
Research Exa and make a compact company prospectus.
```

Say:

> "Checkpoint 2 takes the checkpoint 1 idea and wraps a product surface around it. Still one agent. But now the agent emits trace events, searches with Exa, commits a prospectus object, and the UI renders that state."

> "The state also gets richer. In checkpoint 1 the committed object was `{ items }`. Here it is a full `CompanyProspectus`: products, technologies, users, news, citations, and traces."

### 42-46 Trace As UX

Point at the trace while the run is active.

Say:

> "This trace matters because research agents are not instant. If the user only sees a spinner for 30 seconds, the product feels broken. A trace turns waiting into inspectable progress."

Point at `thinking_tool`.

> "The thinking tool is not hidden chain-of-thought. It is public status. It gives the UI a safe progress note."

Point at `search_tool`.

> "The search tool event shows the query and the reason. Again: reason is not proof. Reason explains why the agent made the move."

Open `checkpoints/02-research-agent-ux/src/product-research.ts` if useful.

Point at:

- Lines 225-228: run starts with trace.
- Lines 236-265: `thinking_tool` appends public trace notes.
- Lines 266-291: `search_tool` appends `reason`, runs Exa, stores compact results.

Key line:

> "Reason explains the move. Citations prove the claim."

If live run is slow:

> "This is actually why I like showing this live. The waiting period is part of the product problem. Long-running agents need state, not just spinners."

### 46-49 Highlights And Search Evidence

Open a search `tool response` in the UI.

Say:

> "These are Exa highlights. The model is not reading ten full webpages here. It gets compact evidence from the search results."

> "This matters for cost, latency, and focus. You want enough context for the model to make a grounded decision, but not so much that every run becomes huge."

Open `checkpoints/02-research-agent-ux/src/product-research.ts`.

Point at:

- Lines 31-33: default query, result count, highlight character cap.
- Lines 95-110: highlight compaction.
- Lines 122-143: Exa search with `contents: { highlights: true }`.
- Lines 112-119: compact search result payload for trace display.

Say:

> "Highlights are input evidence. They do not by themselves make the output true. That is why the final object needs citations."

### 49-52 Answer Object And Schemas

Point at `answer_tool Payload` in the UI.

Say:

> "This is the important object. This is what crosses from model-land into app-land."

Open `checkpoints/02-research-agent-ux/src/product-schemas.ts`.

Point at:

- Lines 3-7: citation schema.
- Lines 15-20: product summary requires citations.
- Lines 46-50: core technology requires citations.
- Lines 58-65: news article requires citations.
- Lines 76-86: `CompanyProspectusSchema`.
- Lines 100-106: answer wrapper and tool wrapper.
- Lines 128-149: trace event schema.

Say:

> "The prospectus has company, website, summary, industry, headquarters, main products, core technologies, users and customers, and recent news. Every important nested item has citations."

Open `checkpoints/02-research-agent-ux/src/product-research.ts`.

Point at:

- Lines 293-335: `answer_tool`.
- Lines 306-308: parse tool input and then parse final prospectus.
- Lines 309-314: validation trace.
- Lines 338-347: tool order.
- Lines 354-360: commit answer and complete run.

Say:

> "The app validates before it renders. This is the boundary. The model does model things, then normal TypeScript takes over."

Padding:

> "This is also where you can add retries. If validation fails, ask the model to repair the object. If a citation is missing, reject it. If a URL is invalid, catch it before the UI trusts it."

### 52-55 Rendered Product

Return to `http://localhost:3002`.

Point at:

- Agent Trace.
- `answer_tool Payload`.
- Company prospectus hero.
- Main Products.
- Core Technologies.
- Users And Customers.
- News And Articles.
- Citations under cards.

Open `checkpoints/02-research-agent-ux/src/ui/render-product.ts` if useful.

Point at:

- Lines 163-181: trace panel.
- Lines 184-194: answer payload panel.
- Lines 197-207: citation rendering.
- Lines 210-222: product cards.

Say:

> "Now the UI is not a chat answer. It is a small research product. You can scan products, technologies, users, news, and citations."

> "This is why I keep saying the product is the state around the agent. Once the agent commits typed state, the UI can be whatever fits the workflow: table, cards, dashboard, review queue, CRM, spreadsheet."

Key line:

> "A research assistant writes an answer. A research product creates a dataset."

Transition:

> "Checkpoint 2 gives us a good UX for one research object: one query, one agent, one cited prospectus. Checkpoint 3 stretches the same pattern into a table: decide the schema, find candidate rows, enrich each row, then render the final dataset."

> "So the jump from checkpoint 2 to checkpoint 3 is: one cited object -> many cited rows."

## Script: 55-60 Checkpoint 3 And Close

Open `http://localhost:3003`.

Say:

> "Checkpoint 3 is the architecture preview. I would not live-code this whole thing today. It is here so you can see how the same idea becomes Websets-shaped."

> "The multi-agent thing here is not vague. It has concrete jobs: schema agent decides columns, prospecting agent finds rows, research agent fills cells with citations, and result builder assembles the table."

Point at UI stages:

- Schema Agent.
- Prospecting Agent.
- Research Agent.
- Result Builder.
- Final table.
- Citation drawer if visible.

Say:

> "Schema agent: decide the fields and criteria. Prospecting agent: find candidate rows. Research agent: enrich each row with decisions and citations. Result builder: deterministic code turns that into the final table."

> "In checkpoint 2, the state was `ProductRun` with traces and one `CompanyProspectus`. In checkpoint 3, the state is `Run` with schema, candidates, enrichments, results, and traces."

Open `checkpoints/03-fake-websets/src/lib/run-pipeline.ts`.

Point at:

- Lines 17-30: empty run shape.
- Lines 47-55: schema stage commits schema.
- Lines 57-67: prospecting stage commits candidates.
- Lines 69-79: research stage commits enrichments.
- Lines 81-93: result builder commits rows.
- Lines 95-107: completed/failed response shape.

Open `checkpoints/03-fake-websets/src/lib/schemas.ts` if time.

Point at:

- Lines 79-90: generated schema.
- Lines 98-117: candidate shape.
- Lines 158-173: enrichment shape.
- Lines 175-180: result row shape.
- Lines 184-207: trace event shape.
- Lines 209-220: run shape.
- Lines 242-247: run request defaults to snapshot mode.

Say:

> "This pipeline is the important shape. Each stage produces typed state. The next stage consumes typed state. The UI renders typed state."

Production gaps:

> "A real production version adds queues, retries, persistence, auth, evals, monitoring, cost controls, deduping, and human review. But those are much easier to reason about once the state boundaries are clear."

Final summary:

> "So the full ladder was: chatbot, search-backed agent, structured cited research agent, product UI, and then a table-shaped multi-stage workflow."

> "The building blocks are prompt, tools, and schemas. Exa gives the agent web observations. Highlights keep context compact. Citations make claims inspectable. Schemas turn model output into app state."

Final thesis:

> "The interesting jump is blob text to inspectable research state."

CTA:

> "Exa is hiring in Singapore, San Francisco, and Zurich. If you like product engineering around agents, search infrastructure, or weird search problems over people, companies, papers, code, and the web, come talk to us."

## What To Say While Commands Run

Use these to avoid dead air.

### During `exa-js`

> "This is the search primitive before we wrap it in an agent. The important fields are title, URL, and highlights. Highlights are compact context for the model."

> "The next step is to give the model this capability as a tool, so it can decide what to search for."

### During `chatbot`

> "This is the seductive part of AI apps: the code is tiny and the output looks useful. But there is no contract here. The model gives us a string. The app has to hope the string is useful."

> "That is fine for a chat demo. It is weak for a research product."

### During `research-text`

> "The model is now allowed to observe the web. That is a real capability jump. But the final surface is still the same: prose."

> "This is why tool calling alone is not the whole product story. The model can be smarter while the UI is still hard to build."

### During `research-citations`

> "Now the model has to commit an object. That means the product has something to hold onto. We can validate it, store it, render it, test it, and eventually evaluate it."

> "This is the first time the output is not just answer-shaped. It is product-shaped."

### During checkpoint 2 UI run

> "The trace turns a long-running model call into visible state. That is a UX improvement and a debugging improvement."

> "The search results are observations. The answer payload is a commitment. The rendered cards are normal frontend code."

## Fallbacks

### If Checkpoint 1 Live API Fails

Say:

> "The live API path is failing, so I am going to use the code to show the shape rather than burn time debugging credentials."

Then show:

- `00-exa-js.ts` for direct `exa.search`.
- `01-chatbot.ts` lines 7-11.
- `02-research-agent-text.ts` lines 20-30.
- `03-research-agent-citations.ts` lines 35-52.
- `shared.ts` lines 31-52 and 116-145.

Run only if recovered:

```bash
pnpm --filter @research-table/01-agent-ladder research-citations
```

### If Checkpoint 2 Live UI Fails

Say:

> "The live one-agent prospectus run is failing, so I am going to show the exact boundary in code and switch to the seeded table demo."

Show:

- `product-research.ts` lines 146-194 for prompt.
- `product-research.ts` lines 236-335 for tools.
- `product-schemas.ts` lines 76-106 for the accepted object.
- `render-product.ts` lines 163-222 for rendering.

Then switch to:

```text
http://localhost:3003
```

Use the seeded completed run.

### If Checkpoint 3 Live Mode Fails

Use snapshot only. Do not debug live mode.

Say:

> "Checkpoint 3 has snapshot mode because this architecture demo should not depend on live calls. The point is the state boundary between stages."

Run:

```bash
curl -s -X POST http://localhost:3003/api/run \
  -H 'content-type: application/json' \
  -d '{"query":"Find search API providers for AI products that offer web search, content retrieval, and developer-friendly integration.","mode":"snapshot","maxCandidates":3,"maxSearches":2}'
```

### If You Are Running Short

Cut in this order:

1. Skip opening `render-product.ts`.
2. Skip opening `checkpoints/03-fake-websets/src/lib/schemas.ts`.
3. Shorten Exa framing to one minute.
4. In checkpoint 1, run only `research-citations` and explain the previous two by code.

Never cut:

- The checkpoint 1 structured output.
- The checkpoint 2 trace.
- The checkpoint 2 `answer_tool Payload`.
- The line: "The interesting jump is blob text to inspectable research state."

### If You Are Running Ahead

Add these, in order:

1. Ask show-of-hands after the final target.
2. Spend 2 more minutes on `SearchToolInputSchema` and `AnswerToolInputSchema`.
3. Spend 2 more minutes on `CompanyProspectusSchema`.
4. Explain evals after checkpoint 3.

Eval padding:

> "If this were a real product, I would add evals around the structured state. Does every rendered claim have a citation? Does the citation support the claim? Did the agent search before answering? Did it use null instead of inventing unsupported fields?"

> "Those evals are much easier because the output is structured. It is harder to evaluate a giant blob of prose than a typed object with fields and citations."

## Short Variant: 45 Minutes

Use this if the schedule collapses:

| Time | Segment |
| --- | --- |
| 0-4 | Setup and thesis. |
| 4-8 | Exa framing. |
| 8-13 | Final target. |
| 13-18 | Agent anatomy. |
| 18-30 | Checkpoint 1. |
| 30-41 | Checkpoint 2. |
| 41-45 | Checkpoint 3 architecture and close. |

Do not ask audience questions. Do not open `render-product.ts`. Do not open checkpoint 3 schemas.

## Long Variant: 75 Minutes

Use this if there is unexpected extra time:

| Time | Segment |
| --- | --- |
| 0-5 | Setup. |
| 5-12 | Exa framing plus human search vs agent search. |
| 12-22 | Final target, Websets, checkpoint 3 seeded UI. |
| 22-31 | Agent anatomy, prompt walkthrough. |
| 31-49 | Checkpoint 1 with Exa SDK search, agent commands, and schema discussion. |
| 49-67 | Checkpoint 2 UI and code walkthrough. |
| 67-73 | Checkpoint 3 architecture, schemas, production gaps. |
| 73-75 | CTA and questions. |

Add this product-design riff:

> "Chat is not bad. Chat is a good interface for conversation. But research often wants comparison and accumulation. If the user asks for one answer, chat is fine. If the user asks for candidates, criteria, sources, and decisions, you probably want a table or review surface."

> "The schema is not just a developer convenience. It encodes what the product thinks research is. Are we collecting companies? Products? People? Papers? Are we deciding yes/no criteria? Are we extracting text fields? The schema is product design."

## Lines To Memorize

```text
The interesting jump is blob text to inspectable research state.
Blob text is easy to generate and hard to build on.
Search makes the model smarter, but it does not make the output product-shaped.
Tools make the model more capable. Schemas make the product more usable.
Reason explains the move. Citations prove the claim.
The agent is not the product. The product is the inspectable state around it.
A research assistant writes an answer. A research product creates a dataset.
Multi-agent is not the point. Typed research state is the point.
```

## One-Screen Presenter Cheat Sheet

```text
0-4    Setup: checkpoints, keys, thesis.
4-9    Why Exa: agents need search they can parse and cite.
9-16   Final target: rows, fields, evidence, decisions.
16-22  Ladder: chatbot -> search -> structured output -> table pipeline.
22-29  Agent anatomy: prompt + tools + schemas.
29-42  C1: raw Exa search, chatbot, search text, cited structured items.
42-55  C2: trace, highlights, answer payload, Zod, rendered prospectus.
55-60  C3: schema, candidates, enrichments, result rows, close.
```

Commands:

```bash
pnpm dev:02
pnpm dev:03
pnpm --filter @research-table/01-agent-ladder exa-js
pnpm --filter @research-table/01-agent-ladder chatbot
pnpm --filter @research-table/01-agent-ladder research-text
pnpm --filter @research-table/01-agent-ladder research-citations
```

Main URLs:

```text
http://localhost:3002
http://localhost:3003
```

## Evidence That This Matches The Repo

Checkpoint 1 files:

- `00-exa-js.ts` has direct `exa.search(...)` with highlighted web results.
- `01-chatbot.ts` has `generateText` with a prompt and text output.
- `02-research-agent-text.ts` adds `search_tool` and still returns prose.
- `03-research-agent-citations.ts` adds `answer_tool` and committed structured items.
- `shared.ts` defines `SearchToolInputSchema`, `AnswerToolInputSchema`, `ResearchItemSchema`, `CitationSchema`, and Exa search with highlights.

Checkpoint 2 files:

- `product-research.ts` defines the system prompt, `thinking_tool`, `search_tool`, `answer_tool`, trace appends, Zod parsing, and answer commit.
- `product-schemas.ts` defines the prospectus, citation, search, thinking, trace, and run schemas.
- `product-server.ts` runs the htmx polling endpoint and starts on port 3002.
- `render-product.ts` renders trace, answer payload, prospectus cards, and citations.

Checkpoint 3 files:

- `run-pipeline.ts` runs schema -> candidates -> enrichments -> result builder.
- `schemas.ts` defines generated schema, candidates, enrichments, result rows, trace events, run state, and snapshot/live request modes.
- `server.ts` seeds an initial completed snapshot run and serves port 3003.
