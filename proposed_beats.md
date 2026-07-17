# Proposed Workshop Beats

Use this for the final slide pass.

## Core Thesis

```text
The interesting jump is blob text -> inspectable research state.
```

Repeat this early, after checkpoint 1, after checkpoint 2, and in the summary.

## Overall Arc

```text
1. Show final target
2. Explain agent anatomy
3. Checkpoint 1: mechanics
4. Checkpoint 2: UX
5. Checkpoint 3: discovery pipeline
6. Summary
```

## Opening / Setup

Say:

```text
This is demo-driven. Most code is already in GitHub.
The checkpoints are there so you can rejoin if you fall behind.
The goal is not to memorize this repo.
The goal is to learn a pattern:
model call -> search tool -> structured output -> product UI.
```

Show:

```text
slides QR
repo link
README
.env keys: OPENAI_API_KEY, EXA_API_KEY
```

## Exa / Why Search

Beat:

```text
Search used to be for humans scanning links.
Agents need search they can parse, cite, and compose.
```

Show:

```text
Exa Websets final target
or checkpoint 3 seeded table
```

Say:

```text
This is not a chat answer.
It is rows, fields, criteria, citations, and state.
This is the product shape we are working toward.
```

## Agent Anatomy

Beat:

```text
agent = prompt + tools + schemas
```

Show:

```text
system prompt slide
```

Point at:

```text
GUIDANCE
TOOLS AVAILABLE
EXAMPLES
OUTPUT CONTRACT
```

Say:

```text
The product question is:
what object crosses from model-land into app-land?
```

## Checkpoint 1: Mechanics

Slide title:

```text
checkpoint-01: live demo, building an agent
```

Bullets:

```text
00-exa-js.ts
- exa.search()
- raw highlighted web results
- no LLM yet

01-chatbot.ts
- generateText()
- blob text
- no tools, no evidence, no output contract

02-research-agent-text.ts
- add search_tool
- model can observe the web
- better recency / grounding
- but final answer is still blob text

03-research-agent-citations.ts
- add answer_tool
- force structured cited items
- output is now data
```

Demo:

```bash
pnpm --filter @research-table/01-agent-ladder exa-js
pnpm --filter @research-table/01-agent-ladder chatbot
pnpm --filter @research-table/01-agent-ladder research-text
pnpm --filter @research-table/01-agent-ladder research-citations
```

Point at code:

```text
00-exa-js.ts: exa.search with highlights
01-chatbot.ts: generateText
02-research-agent-text.ts: search_tool
shared.ts: SearchToolInputSchema, searchTool
03-research-agent-citations.ts: answer_tool
shared.ts: AnswerToolInputSchema, ResearchItemSchema, CitationSchema
```

Say:

```text
00-exa-js shows the search primitive by itself.
Checkpoint 1 then turns that primitive into a tool the model can call.
By the end, checkpoint 1 is already a research agent.
If the workshop title were only "build a research agent", we are kind of done.
But this is still terminal output.
The next question is: what product UX can structured output unlock?
```

Key line:

```text
Tools make the model more capable.
Schemas make the product more usable.
```

## Checkpoint 2: UX

Slide title:

```text
checkpoint-02: better UX for a research agent
```

Bullets:

```text
checkpoint 1:
structured output in terminal

checkpoint 2:
structured output as product state

trace = what is the agent doing?
reason = why did it search?
highlights = what evidence did it read?
answer_tool payload = what object did it commit?
Zod = what does the app trust?
rendered UI = what does the user see?
```

Demo:

```text
open http://localhost:3002
run default query:
Research Exa and make a compact company prospectus.
```

Point at UI:

```text
trace
thinking_tool
search_tool reason
tool response / highlights
answer_tool payload
Zod validation
rendered prospectus
citations
```

Point at code if time:

```text
product-research.ts:
- thinking_tool
- search_tool
- answer_tool
- ProspectusAnswerSchema.parse

product-schemas.ts:
- CompanyProspectusSchema
- CitationSchema
- TraceEventSchema

render-product.ts:
- renderTrace
- renderAnswerObject
- renderCitations
- renderProduct
```

Say:

```text
Checkpoint 1 shows the agent works.
Checkpoint 2 shows the user can inspect the work.
```

Key lines:

```text
Reason explains the move.
Citations prove the claim.

The agent is not the product.
The product is the inspectable state around it.
```

## Checkpoint 3: Discovery Pipeline

Slide title:

```text
checkpoint-03: mini-websets / general discovery
```

Bullets:

```text
checkpoint 2:
I know the object -> research it

checkpoint 3:
I do not know the rows yet -> discover + enrich them

query -> schema -> candidates -> enrichments -> results

schema-agent.ts -> decides columns / criteria
prospecting-agent.ts -> finds candidate rows
research-agent.ts -> fills cells with evidence + citations
result-builder.ts -> plain code assembles final table
```

Demo:

```text
open http://localhost:3003
```

Point at code:

```text
run-pipeline.ts:
schemaAgent()
prospectingAgent()
researchCandidates()
buildResults()
```

Say:

```text
Checkpoint 2 researches one known object.
Checkpoint 3 discovers many unknown rows and turns them into a cited table.
```

Key lines:

```text
Multi-agent is not the point.
Typed state moving through stages is the point.

A research assistant writes an answer.
A research product creates a dataset.
```

## Summary Slide

Beats:

```text
- Agents need web access for recency and grounding.
- Exa is a good search primitive for agents.
- Highlights give compact evidence.
- Structured outputs create product state.
- Better UX than chat means traces, tables, citations, and typed state.
- The interesting jump is blob text -> inspectable research state.
```

Hiring:

```text
Exa is hiring in Singapore, SF, Zurich.
Product engineering: agents, schemas, UX, evals.
Systems: crawlers, vector DBs, embeddings, search infra.
```

## If You Need Extra Time

Add after checkpoint 2:

```text
Chat is not bad.
Chat is good for conversation.
But research is often comparison and accumulation.
If the user asks for candidates, criteria, sources, and decisions,
you probably want a table or review surface.
```

Add before checkpoint 3:

```text
Checkpoint 2 is good when the user knows what to research.
But many workflows start with discovery.
Find me companies.
Find me people.
Find me papers.
Find me products.
That means the system has to discover rows before it can research them.
```

## If You Are Running Long

Cut:

```text
- detailed code walkthrough of render-product.ts
- checkpoint 3 schemas.ts
- long Exa intro
```

Do not cut:

```text
- checkpoint 1 structured output
- checkpoint 2 answer_tool payload
- checkpoint 3 schema -> candidates -> enrichments -> results
```

## Lines To Memorize

```text
The interesting jump is blob text -> inspectable research state.

Search makes the model smarter,
but it does not make the output product-shaped.

Tools make the model more capable.
Schemas make the product more usable.

Reason explains the move.
Citations prove the claim.

Checkpoint 1 shows the agent works.
Checkpoint 2 shows the user can inspect the work.

Checkpoint 2 researches one known object.
Checkpoint 3 discovers many unknown rows.

The agent is not the product.
The product is the inspectable state around it.

A research assistant writes an answer.
A research product creates a dataset.
```
