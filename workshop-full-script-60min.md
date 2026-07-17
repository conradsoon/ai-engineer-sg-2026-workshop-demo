# Full 60-Minute Script

This is the version to speak from if you are worried the workshop is too short.

Do not race. Your job is not to show every file. Your job is to make one idea land:

> A research agent is useful when it turns web observations into structured, cited, inspectable product state.

If you speak at a normal pace and actually pause on the demos, this fills 60 minutes.

## Locked Timing

| Time | Segment | Must Hit |
| --- | --- | --- |
| 0-4 | Setup | Repo, keys, checkpoints, no typing-speed workshop. |
| 4-9 | Exa framing | Search for AI, not just search for humans. |
| 9-16 | Final target | Websets / checkpoint 3 as the destination. |
| 16-22 | AI engineer ladder | Chatbot -> RAG/tool agent -> structured research -> multi-agent table. |
| 22-29 | Agent anatomy | Prompt + tools + schemas; walk the system prompt slowly. |
| 29-42 | Checkpoint 1 | Three terminal demos and code reading. |
| 42-55 | Checkpoint 2 | Main UI demo plus code/schema walkthrough. |
| 55-60 | Checkpoint 3 + close | Architecture pattern, production gaps, CTA. |

If you are ahead of time, slow down in checkpoint 1 and checkpoint 2. Do not expand checkpoint 3 too much.

## 0-4: Setup

Slide: title / repo / QR.

Say:

> "Okay, we are going to get started. This is a demo-driven workshop. I am not going to live-code a whole app from zero, because that usually just turns into everyone watching someone type. Instead, the repo is split into checkpoints."

> "If you want to run along, use the README. You will need an OpenAI API key and an Exa API key for live mode. But if you do not want to run everything now, that is completely fine. The checkpoints are there so you can come back to the code later."

> "The goal is not to memorize this exact repo. The goal is to understand a pattern you can reuse: start with a model call, give it search, force it to produce structured cited output, and then build a product UI around that state."

Pause.

> "The main thesis for the whole workshop is: the interesting jump is not chatbot to agent. The interesting jump is blob text to inspectable research state."

If you need 30 more seconds:

> "So when I say 'research agent' today, I do not just mean 'LLM writes a report.' I mean something that produces state a product can render, inspect, retry, and cite."

Transition:

> "Before we touch code, I want to explain why Exa cares about this."

## 4-9: Exa Framing

Slide: whoami / why Exa cares.

Say:

> "Exa is building search for AI. That is the short marketing version. The slightly more concrete version is: search has historically been built for humans. You type a query, look at ten links, click around, and decide what to trust."

> "But increasingly, search requests are going to be made by models and agents. A coding agent needs to search code or docs. A finance agent needs to search filings. A sales agent might search companies and people. A research agent needs to search the live web."

> "That changes what good search looks like. A human can scan a page of links. A model needs a structured response. It needs title, URL, maybe content, maybe highlights, maybe metadata, and ideally citations the product can show to the user."

Pause.

> "That is why you will see highlights and citations throughout this workshop. Highlights are compact web evidence for the model. Citations are receipts for the user."

If you need 1 more minute:

> "A common failure mode in agent products is that the model sounds confident because the final answer is well-written. But a well-written answer is not the same as a grounded answer. The product needs to preserve the evidence path."

> "Search gives the model a way to see the live web. The schema gives the app a way to decide what it accepts from the model. The citations give the user a way to inspect the claim."

Transition:

> "Now let me show the product shape that motivates all of this."

## 9-16: Final Target

Open real Websets if it is stable. Otherwise open `http://localhost:3003`.

If using Websets, show the Singapore AI engineer search.

Say:

> "This is the kind of product shape we are building toward. Not this exact production system, and not the full internals, but the shape."

Point at rows.

> "The output is not one big answer. It is a set of rows. Each row is a candidate. Each candidate can be judged, enriched, cited, filtered, and inspected."

Point at evidence / reasoning if visible.

> "This matters because research is often not a single answer. Research is accumulation. You collect entities, compare them, fill fields, and decide whether they match criteria."

If showing checkpoint 3:

> "This local checkpoint is a tiny version of that idea. The query is: find search API providers for AI products. The system turns that into schema, candidates, enrichments, and a final table."

Use this exact explanation:

> "There are four stages here. First, decide what columns or criteria the table should have. Second, find candidate rows. Third, research each candidate and attach citations. Fourth, build a deterministic final table."

Pause on the UI.

> "The important thing is that every stage creates state. Not just prose. State."

Audience calibration, if needed:

> "Quick show of hands: how many of you have built a tool-calling agent before?"

Then:

> "Okay. If you have, the early checkpoint will look simple, but pay attention to the output contract. If you have not, checkpoint 1 is the core loop in the smallest form."

Key line:

> "The agent is not the product. The product is the inspectable state around it."

Transition:

> "Now I am going to back up and build toward this from the smallest possible agent."

## 16-22: AI Engineer Ladder

Slide: AI engineer hello world.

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

If you need 1 more minute:

> "A chatbot has almost no durable state. A RAG answer has observations, but often hides them. A structured research agent has an object. A multi-stage research product has a run: schema, candidates, enrichments, results, traces, errors."

> "That is what makes it debuggable. That is what makes it a product instead of a demo."

Transition:

> "So what is an agent, mechanically?"

## 22-29: Agent Anatomy

Slide: long system prompt.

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

If you need another minute:

> "If the object is just a string, your product is probably going to look like chat. If the object is a list of cited items, you can render cards. If the object is rows and columns, you can render a table. The schema shapes the product."

Transition:

> "Now let us make this concrete in checkpoint 1."

## 29-42: Checkpoint 1

This is where you deliberately slow down. Do not rush the terminal commands.

### 29-32: Chatbot

Open `checkpoints/01-agent-ladder/src/01-chatbot.ts`.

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

### 32-36: Search-Backed Blob Text

Open `checkpoints/01-agent-ladder/src/02-research-agent-text.ts`.

Say:

> "Now we add the first real agent move: a tool."

Point at `tools`.

> "The tool is `search_tool`. It has a description, it has a strict input schema, and it has an execute function."

Open `shared.ts`.

Point at `SearchToolInputSchema`.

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

### 36-42: Structured Cited Items

Open `checkpoints/01-agent-ladder/src/03-research-agent-citations.ts`.

Say:

> "Now we add the important tool: `answer_tool`."

Point at `answer_tool`.

> "This tool is not for observing the world. It is for committing the result. The model has to call it with structured cited items."

Open `shared.ts`.

Point at:

- `ResearchItemSchema`
- `AnswerToolInputSchema`
- `CitationSchema`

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

Recap checkpoint 1:

> "Checkpoint 1 added one capability at a time. First, model call. Second, search tool. Third, answer tool with structured cited output."

> "That is basically the whole workshop in miniature."

Key line:

> "Tools make the model more capable. Schemas make the product more usable."

Transition:

> "Now we have structured research state. So the next question is: why are we still pretending the UI has to be chat?"

## 42-55: Checkpoint 2

Open `http://localhost:3002`.

Run the default query:

```text
Research Exa and make a compact company prospectus.
```

Say:

> "Checkpoint 2 takes the checkpoint 1 idea and wraps a product surface around it. Still one agent. But now the agent emits trace events, searches with Exa, commits a prospectus object, and the UI renders that state."

### 42-46: Trace As UX

Point at trace while the run is active.

> "This trace matters because research agents are not instant. If the user only sees a spinner for 30 seconds, the product feels broken. A trace turns waiting into inspectable progress."

Point at `thinking_tool`.

> "The thinking tool is not hidden chain-of-thought. It is public status. It gives the UI a safe progress note."

Point at `search_tool`.

> "The search tool event shows the query and the reason. Again: reason is not proof. Reason explains why the agent made the move."

Key line:

> "Reason explains the move. Citations prove the claim."

If the live run is slow:

> "This is actually why I like showing this live. The waiting period is part of the product problem. Long-running agents need state, not just spinners."

### 46-49: Highlights

Open a search `tool response`.

Say:

> "These are Exa highlights. The model is not reading ten full webpages here. It gets compact evidence from the search results."

> "This matters for cost, latency, and focus. You want enough context for the model to make a grounded decision, but not so much that every run becomes huge."

Say:

> "But highlights are still input evidence. They do not by themselves make the output true. That is why the final object needs citations."

### 49-52: Answer Object And Schemas

Point at `answer_tool Payload`.

Say:

> "This is the important object. This is what crosses from model-land into app-land."

Open `checkpoints/02-research-agent-ux/src/product-schemas.ts`.

Point at `CompanyProspectusSchema`.

> "The prospectus has company, website, summary, industry, headquarters, main products, core technologies, users and customers, and recent news."

Point at citation schemas.

> "Every important nested item has citations."

Open `checkpoints/02-research-agent-ux/src/product-research.ts`.

Point at `ProspectusAnswerSchema.parse`.

> "The app validates before it renders. This is the boundary. The model does model things, then normal TypeScript takes over."

If you need 1 more minute:

> "This is also where you can add retries. If validation fails, you can ask the model to repair the object. If a citation is missing, you can reject it. If a URL is invalid, you can catch it before the UI trusts it."

### 52-55: Rendered Product

Return to UI.

Point at rendered prospectus.

Say:

> "Now the UI is not a chat answer. It is a small research product. You can scan products, technologies, users, news, and citations."

> "This is why I keep saying the product is the state around the agent. Once the agent commits typed state, the UI can be whatever fits the workflow: table, cards, dashboard, review queue, CRM, spreadsheet."

Key line:

> "A research assistant writes an answer. A research product creates a dataset."

Transition:

> "Checkpoint 2 handles one company. Checkpoint 3 asks what happens when the unit of work becomes many rows."

## 55-60: Checkpoint 3 And Close

Open `http://localhost:3003`.

Say:

> "Checkpoint 3 is the architecture preview. I would not live-code this whole thing today. It is here so you can see how the same idea becomes Websets-shaped."

Point at stages.

> "Schema agent: decide the fields and criteria. Prospecting agent: find candidate rows. Research agent: enrich each row with decisions and citations. Result builder: deterministic code turns that into the final table."

Open `checkpoints/03-fake-websets/src/lib/run-pipeline.ts`.

Say:

> "This pipeline is the important shape. Each stage produces typed state. The next stage consumes typed state. The UI renders typed state."

Say production gaps:

> "A real production version adds queues, retries, persistence, auth, evals, monitoring, cost controls, deduping, and human review. But those are much easier to reason about once the state boundaries are clear."

Final summary:

> "So the full ladder was: chatbot, search-backed agent, structured cited research agent, product UI, and then a table-shaped multi-stage workflow."

> "The building blocks are prompt, tools, and schemas. Exa gives the agent web observations. Highlights keep context compact. Citations make claims inspectable. Schemas turn model output into app state."

Final thesis:

> "The interesting jump is blob text to inspectable research state."

CTA:

> "Exa is hiring in Singapore, San Francisco, and Zurich. If you like product engineering around agents, search infrastructure, or weird search problems over people, companies, papers, code, and the web, come talk to us."

## If You Are Still Short At Minute 45

Do not panic. Add this after checkpoint 2:

> "Let me make the design point more explicit. Chat is not bad. Chat is a good interface for conversation. But research often wants comparison and accumulation. If the user asks for one answer, chat is fine. If the user asks for candidates, criteria, sources, and decisions, you probably want a table or review surface."

> "This is why the schema matters so much. The schema is not just a developer convenience. It encodes what the product thinks research is. Are we collecting companies? Products? People? Papers? Are we deciding yes/no criteria? Are we extracting text fields? The schema is product design."

> "Once you see it that way, the model is not the center of the product. The state model is."

That adds 2-3 minutes.

## If You Are Still Short At Minute 52

Add this before closing:

> "One thing I would do next if this were more than a workshop is add evals. For example: does every rendered claim have a citation? Does the cited source actually support the claim? Did the agent search before answering? Did it use null instead of inventing unsupported fields?"

> "Those evals are easier because the output is structured. It is much harder to evaluate a giant blob of prose than a typed object with fields and citations."

That adds 2 minutes.

## If You Are Running Long

Cut these:

1. Do not open checkpoint 3 source files.
2. Do not open `render-product.ts`.
3. Skip the audience calibration.
4. In checkpoint 1, run only `research-citations` and explain the previous two files by inspection.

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

