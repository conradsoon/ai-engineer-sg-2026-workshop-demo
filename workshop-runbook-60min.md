# Workshop Runbook: 60-70 Minutes

This is the version to run when you are tired, the room is large, and the workshop starts soon.

Core thesis:

> The interesting jump is not chatbot -> agent. The interesting jump is blob text -> inspectable research state.

Secondary thesis:

> Tools make the model more capable. Schemas make the product more usable.

## What To Cut

- Do not live-build checkpoint 3.
- Do not explain every file in checkpoint 2.
- Do not live-debug API keys in front of the room.
- Do not try to teach all of Vercel AI SDK, Exa, Zod, Express, htmx, and multi-agent orchestration.
- Do not promise this is production Websets. It is a small teaching version of the shape.

## What To Hit

- Exa gives agents a reliable web observation primitive.
- Highlights are compact evidence for the model.
- `reason` explains why a tool call happened.
- Citations prove the claims shown in the product.
- Zod schemas are the boundary between model output and app state.
- The product is not the agent. The product is the inspectable state around the agent.

## Preflight

Run this before people arrive:

```bash
pnpm install
pnpm typecheck
pnpm smoke:snapshot
```

If you are comfortable spending live API calls, also run:

```bash
pnpm --filter @research-table/01-agent-ladder smoke:live
pnpm --filter @research-table/02-research-agent-ux smoke:live
pnpm --filter @research-table/03-fake-websets smoke:live
```

Start the two visual demos in separate terminals:

```bash
pnpm dev:02
```

```bash
pnpm dev:03
```

Open:

- `http://localhost:3002`
- `http://localhost:3003`
- `README.md`
- `checkpoints/01-agent-ladder/src/01-chatbot.ts`
- `checkpoints/01-agent-ladder/src/02-research-agent-text.ts`
- `checkpoints/01-agent-ladder/src/03-research-agent-citations.ts`
- `checkpoints/01-agent-ladder/src/shared.ts`
- `checkpoints/02-research-agent-ux/src/product-research.ts`
- `checkpoints/02-research-agent-ux/src/product-schemas.ts`
- `checkpoints/03-fake-websets/src/lib/run-pipeline.ts`

## 65-Minute Run Of Show

| Time | Segment | What Happens |
| --- | --- | --- |
| 0-4 | Setup | QR, repo, keys, checkpoint expectation. |
| 4-9 | Whoami / Exa framing | Search for humans vs search for agents. |
| 9-14 | Demo first | Run checkpoint 2 UI and point at trace, reasons, highlights, answer object, citations. |
| 14-20 | Agent anatomy | Prompt + tools + schemas. Show the system prompt slide. |
| 20-34 | Checkpoint 1 | Terminal ladder: chatbot -> search-backed blob -> cited structured items. |
| 34-52 | Checkpoint 2 | Product UX walkthrough: why typed state renders better than chat. |
| 52-61 | Checkpoint 3 | Architecture walkthrough only: schema -> candidates -> enrichment -> result rows. |
| 61-65 | Summary / CTA | Repeat thesis, hiring, links, questions. |
| 65-70 | Buffer | Q&A, retry demo, or show Websets/search.exa.ai if time remains. |

If you start late, cut checkpoint 3 to 4 minutes and say it is take-home code.

## Opening Script

"This is going to be demo-driven. Most of the code is already in GitHub, and the repo is split into checkpoints so you can fall behind and rejoin. If you want to run alongside, use the README. Live mode needs `OPENAI_API_KEY` and `EXA_API_KEY`; checkpoint 3 also has snapshot mode so the demo is not hostage to live APIs."

"The thing I want you to leave with is this: the hard part is not just making a model call a tool. The useful product jump is turning blob text into inspectable research state: rows, fields, citations, traces, and typed objects your app can trust."

## Exa Framing Script

"Exa is building search for AI. The bet is that more and more search queries will not be typed by humans into a search box. They will be made by agents: coding agents searching GitHub, finance agents searching filings, research agents searching the web."

"That changes what search needs to look like. An agent does not just need ten blue links. It needs results it can parse, compact content it can read, and sources it can cite. That is why highlights and citations show up throughout this demo."

## Demo First: Checkpoint 2

Open `http://localhost:3002`.

Use the default query:

```text
Research Exa and make a compact company prospectus.
```

Say:

"Before we build up from the basics, I want to show the end state for the main workshop path. This is one research agent. It searches, shows its trace, and commits a structured prospectus."

Point at:

- `thinking_tool`: public progress, not hidden chain-of-thought.
- `search_tool.reason`: why the agent searched.
- `tool response`: highlighted search results.
- `answer_tool Payload`: the app-owned object.
- `validation_passed`: Zod boundary.
- rendered prospectus cards and citations.

Good line:

"Reason explains the move. Citations prove the claim."

If the run is slow:

"This is a useful failure mode to see. The UI is not waiting for one final chat bubble; it can show the run as state arrives."

## Agent Anatomy

Use the slide with the long system prompt.

Say:

"For this workshop, an agent is just prompt plus tools plus schemas. The prompt says what good work looks like. Tools let the model observe or act. Schemas define what the model is allowed to call and what the app will accept back."

"The part that changes from run to run should usually be small: the user query, the search results, the current object being enriched. The stable instruction stays in the system prompt."

Point at:

- `GUIDANCE`
- `TOOLS AVAILABLE`
- `EXAMPLES`
- `OUTPUT CONTRACT`

Good line:

"The product question is: what object crosses from model-land into app-land?"

## Checkpoint 1: Terminal Ladder

Goal: teach one added capability per file.

Open:

- `checkpoints/01-agent-ladder/src/01-chatbot.ts`
- `checkpoints/01-agent-ladder/src/02-research-agent-text.ts`
- `checkpoints/01-agent-ladder/src/03-research-agent-citations.ts`
- `checkpoints/01-agent-ladder/src/shared.ts`

Run:

```bash
pnpm --filter @research-table/01-agent-ladder chatbot
```

Say:

"This is the AI engineer hello world. We call a model and get blob text. It is useful, but it is limited to what the model already knows, and the format is whatever the model feels like returning."

Run:

```bash
pnpm --filter @research-table/01-agent-ladder research-text
```

Say:

"Now we add one tool: `search_tool`. The agent can observe the web before it answers. This usually makes the answer better, especially for current or niche information. But the final answer is still blob text."

Point at `SearchToolInputSchema` in `shared.ts`.

Say:

"The model is not calling an arbitrary function with arbitrary JSON. It gets a typed input schema: `query` and `reason`."

Run:

```bash
pnpm --filter @research-table/01-agent-ladder research-citations
```

Say:

"Now we add `answer_tool`. This is the first moment where the output becomes useful software state. The model must commit `{ items }`, and every item has name, url, summary, and citations."

Point at `AnswerToolInputSchema` and `ResearchItemSchema`.

Good line:

"Tool calls make the model more capable. Structured outputs make the product more usable."

## Checkpoint 2: Product UX

Return to `http://localhost:3002`.

Open:

- `checkpoints/02-research-agent-ux/src/product-research.ts`
- `checkpoints/02-research-agent-ux/src/product-schemas.ts`
- `checkpoints/02-research-agent-ux/src/ui/render-product.ts`

Say:

"Checkpoint 2 asks: once we have typed research state, what does the product surface look like? The default answer in AI apps is usually a chat transcript. But research often wants a table, cards, fields, filters, citations, and a trace."

Point at `product-research.ts`:

- `thinking_tool`
- `search_tool`
- `answer_tool`
- `prepareStep`
- `ProspectusAnswerSchema.parse(...)`

Say:

"This is still only one agent. The important thing is not the number of agents. The important thing is that the agent is forced to commit a typed object before the UI trusts it."

Point at `product-schemas.ts`:

- `CompanyProspectusSchema`
- `ProductSummarySchema`
- `TechnologySummarySchema`
- `CitationSchema`
- `TraceEventSchema`

Say:

"The UI is boring in the best way: it renders normal typed data. That is the point. Once model output has crossed the schema boundary, normal software engineering takes over."

Point at the UI:

- trace panel
- search params and reason
- highlighted results
- answer payload
- citations under each card

Good lines:

"The agent is not the product. The product is the inspectable state around it."

"Chat hides intermediate state. A run page can show what happened and why."

## Checkpoint 3: Architecture Only

Open `http://localhost:3003`.

Use snapshot mode unless everything is fast and stable.

Say:

"Checkpoint 3 is the take-home version of the architecture. I would not live-code this in a 60-minute workshop. The point is to show how checkpoint 2 scales from one company prospectus to a Websets-shaped table."

Point at the UI stages:

- Schema Agent
- Prospecting Agent
- Research Agent
- Result Builder
- final table

Open:

- `checkpoints/03-fake-websets/src/lib/run-pipeline.ts`
- `checkpoints/03-fake-websets/src/lib/snapshots.ts`
- `checkpoints/03-fake-websets/src/agents/schema-agent.ts`
- `checkpoints/03-fake-websets/src/agents/prospecting-agent.ts`
- `checkpoints/03-fake-websets/src/agents/research-agent.ts`

Say:

"The schema agent decides what columns and criteria the table needs. The prospecting agent finds candidate rows. The research agent fills fields and attaches citations. The result builder is normal deterministic TypeScript."

"Notice the pattern: model call, typed output, validation, app-owned state. Multi-agent is not the point. Validated research state is the point."

If short on time, only show `run-pipeline.ts` and say:

"The repo has the full implementation, but for the workshop the takeaway is the boundary between each stage."

## Production Gaps

Say this only if there is time:

"What is missing from the workshop version? Queues, retries, streaming storage, auth, evals, cost controls, cache policy, better deduping, human review, and monitoring. But those are normal systems problems once the state model is clear."

"The workshop version is useful because it isolates the core loop: search, observe highlights, commit typed state, validate, render, cite."

## Closing Script

"The three building blocks are prompt, tools, and schemas. Exa gives the agent a strong web observation tool. Highlights make web context compact enough for the model. Citations make the product auditable. Zod makes the app boundary explicit."

"The thing I want to push people on is UX. A research assistant writes an answer. A research product creates inspectable state. As AI engineers, we should try to build more than blob text."

"Exa is hiring in Singapore, San Francisco, and Zurich. If product engineering around agents, search infrastructure, or new search domains sounds fun, come talk to us."

## Fallbacks

If checkpoint 2 live call fails:

- Say the failure is at the live API layer, not the architecture.
- Show `product-research.ts` and `product-schemas.ts`.
- Switch to checkpoint 3 seeded snapshot UI at `http://localhost:3003`.
- Point at seeded traces and final table.

If checkpoint 1 live calls are slow:

- Run only `research-citations`.
- Explain the first two files from code.
- Move on.

If you are running out of time:

- Skip the checkpoint 2 source walkthrough.
- Keep the UI explanation.
- Collapse checkpoint 3 to `run-pipeline.ts` plus one architecture sentence.

If the audience is advanced:

- Spend more time on schema boundaries, retries, runtime validation, and result builder.

If the audience is beginner-heavy:

- Spend more time on checkpoint 1 and say checkpoint 3 is take-home.

## One-Screen Cheat Sheet

Main path:

```text
Demo first -> agent anatomy -> checkpoint 1 ladder -> checkpoint 2 UX -> checkpoint 3 architecture -> CTA
```

Commands:

```bash
pnpm dev:02
pnpm dev:03
pnpm --filter @research-table/01-agent-ladder chatbot
pnpm --filter @research-table/01-agent-ladder research-text
pnpm --filter @research-table/01-agent-ladder research-citations
```

Lines to remember:

```text
The interesting jump is blob text -> inspectable research state.
Tools make the model more capable. Schemas make the product more usable.
Reason explains the move. Citations prove the claim.
The agent is not the product. The product is the inspectable state around it.
Once typed state exists, normal software engineering takes over.
Live-run, don't live-build.
```
