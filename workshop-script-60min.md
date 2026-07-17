# 60-Minute Talk Track

Use this when you need to stretch the current script into a full workshop without adding random filler.

The audience does not need more concepts. They need you to pause longer on the same three ideas:

1. Blob text is a bad product interface.
2. Tool calls let the model observe the web.
3. Schemas turn model output into app state.

The workshop is not padded by adding more features. It is padded by making those ideas obvious.

## The One-Sentence Version

> We are going to start with a chatbot, give it search, force it to return structured cited data, then turn that data into a product UI instead of another chat bubble.

## 60-Minute Shape

| Time | Segment | Purpose |
| --- | --- | --- |
| 0-5 | Room setup | Links, repo, keys, expectations. |
| 5-10 | Exa framing | Why agents need search. |
| 10-15 | Show Websets / final target | Give the audience the destination. |
| 15-20 | Agent anatomy | Prompt + tools + schemas. |
| 20-35 | Checkpoint 1 | Chatbot -> search -> structured citations. |
| 35-50 | Checkpoint 2 | Structured state becomes a product UI. |
| 50-56 | Checkpoint 3 | Same pattern stretched into a table pipeline. |
| 56-60 | Summary / CTA / questions | Repeat the thesis. |

If you are speaking quickly, each segment has padding prompts below.

## 0-5: Room Setup

Say:

> "This is going to be mostly demo-driven. I am not going to live-code an entire app from scratch, because that mostly teaches everyone how fast I can type. The repo is split into checkpoints, so if you want to run along, you can jump in at the checkpoint that matches where we are."

> "For live mode you need an OpenAI API key and an Exa API key. But if you are just following the ideas, you do not need to get everything running right now. The point is the pattern."

Padding if needed:

> "The reason I structured it as checkpoints is that agent demos are very easy to lose track of. One minute you are talking about prompts, then tool calls, then schemas, then frontend state. Checkpoints let us isolate one idea at a time."

Transition:

> "Before the code, I want to explain why Exa cares about this."

## 5-10: Exa Framing

Say:

> "Exa is building search for AI. The simple version is: today search is mostly designed for humans. You type a query, scan links, click around, and decide what to trust."

> "But agents use search differently. A coding agent might search GitHub. A finance agent might search filings. A research agent might search the live web. The user is not always the person typing into a search box. The user might be the model."

> "That means the search primitive has to be different. The model needs results it can parse, enough content to reason over, and citations so the product can show where claims came from."

Padding if needed:

> "A normal search result page is optimized for eyeballs. An agent needs something closer to an API response: title, URL, useful text, metadata, maybe freshness, maybe highlights. That is why in the demos I keep pointing at highlights and citations."

> "Highlights are important because they keep the context compact. We do not want to dump ten entire webpages into the model every time. We want enough evidence for the model to make progress."

Transition:

> "Now let me show the product shape we are working backwards from."

## 10-15: Show Websets / Final Target

Open Websets or the checkpoint 3 UI.

Say:

> "This is the kind of shape we are building toward. Not this exact production system, obviously, but the shape: a search turns into rows, each row gets evaluated or enriched, and the product shows the state."

> "The thing to notice is that this is not just a chat answer. It is a dataset. There are rows, fields, evidence, and decisions."

Padding if needed:

> "When people say 'agent', they often imagine a single magical loop. But in product terms, what matters is the state that loop creates. Can I inspect it? Can I retry part of it? Can I show citations? Can I render it in a table? Can I debug why a row passed or failed?"

> "That is the mental model for the rest of this workshop. The agent is just how we produce the state. The product is the state and the UI around it."

Key line:

> "The agent is not the product. The product is the inspectable state around it."

Transition:

> "So what is an agent in this workshop? I am going to define it in the most boring way possible."

## 15-20: Agent Anatomy

Show the system prompt slide.

Say:

> "For today, an agent is prompt plus tools plus schemas."

> "The prompt tells the model what job it is doing. The tools are the things it can call. The schemas define the shape of the tool inputs and the final output."

Point at the prompt sections:

- `GUIDANCE`
- `TOOLS AVAILABLE`
- `EXAMPLES`
- `OUTPUT CONTRACT`

Say:

> "This prompt has a role, rules, tools, examples, and an output contract. The examples are not decorative. They are there because models do better when you show the shape of good work."

Padding if needed:

> "The mistake I see a lot is people put everything in prose and hope the model behaves. That is fine for demos, but once the output feeds software, hope is not a good interface. You need a contract."

> "The contract can be a JSON schema, a Zod schema, a tool schema, whatever. The important bit is that the app has a boundary where it says: I accept this shape, and I reject everything else."

Key line:

> "The product question is: what object crosses from model-land into app-land?"

Transition:

> "Now let us build that up from the smallest possible version."

## 20-35: Checkpoint 1

Goal: spend 15 minutes here. This is where beginners catch up.

### 20-24: Plain Chatbot

Open `checkpoints/01-agent-ladder/src/01-chatbot.ts`.

Run:

```bash
pnpm --filter @research-table/01-agent-ladder chatbot
```

Say:

> "This is the smallest useful AI app: call a model, pass a prompt, print text."

> "This is still valuable. A lot of products start here. But the model is limited by its training data, and it can answer in any format it wants."

Padding if command is running:

> "The important thing here is what is missing. There is no tool. There is no source of truth. There is no output contract. The model can be helpful, but the app cannot really trust the shape of the answer."

Point at `generateText`.

Say:

> "This is why chatbot demos are so seductive. The code is tiny. But tiny code does not mean you have a product boundary."

### 24-29: Add Search

Open `checkpoints/01-agent-ladder/src/02-research-agent-text.ts`.

Run:

```bash
pnpm --filter @research-table/01-agent-ladder research-text
```

Say:

> "Now we add `search_tool`. The model can search before answering."

> "This is the first big upgrade: the model is no longer limited to what it already knows. It can observe the web."

Point at:

- `tools`
- `search_tool`
- `SearchToolInputSchema`
- `prepareStep`

Padding if command is running:

> "Notice that the model is not just calling arbitrary code. We give it a schema for the input. In this case it needs a query and a reason. That reason is useful for us because it tells the UI and the developer why the model searched."

> "This is already a research agent in the simple sense. It has a goal, it can call a search tool, and it uses the observations to answer."

After output:

> "This answer is better grounded, but it is still blob text. If I run it again, it might format the answer differently. It might use bullets, paragraphs, a table, or citations in a different style."

Key line:

> "Search improves the answer, but it does not automatically make the product easier to build."

### 29-35: Add Structured Cited Output

Open `checkpoints/01-agent-ladder/src/03-research-agent-citations.ts` and `shared.ts`.

Run:

```bash
pnpm --filter @research-table/01-agent-ladder research-citations
```

Say:

> "Now we add the second tool: `answer_tool`. This is not a web search tool. This is a commit tool. It is how the model hands structured state back to the app."

Point at:

- `answer_tool`
- `AnswerToolInputSchema`
- `ResearchItemSchema`
- `committedItems`

Padding if command is running:

> "This is the key move. Instead of asking the model to end with prose, we ask it to call a tool with a structured object. The app parses it. If it passes, we can render it. If it fails, we can retry or show an error."

> "At this point, the output is not merely an answer. It is data. It has names, URLs, summaries, and citations."

After output:

> "This is still ugly because we are in the terminal. But it is a fundamentally different kind of ugly. It is structured ugly. And structured ugly is something we can build on."

Checkpoint 1 recap:

> "So checkpoint 1 is the whole workshop in miniature: model call, then tool call, then structured cited output."

Key line:

> "Tools make the model more capable. Schemas make the product more usable."

Transition:

> "Now the obvious question is: if we have structured state, why are we still showing it like terminal output or chat text?"

## 35-50: Checkpoint 2

Goal: spend 15 minutes here. This is the main product demo.

Open `http://localhost:3002`.

Run default query:

```text
Research Exa and make a compact company prospectus.
```

Say:

> "Checkpoint 2 is the same basic idea, but with a product surface around it. One research agent searches with Exa, emits trace events, commits a structured prospectus, and the UI renders it."

### 35-39: Trace

Point at trace.

Say:

> "This trace is not here to look fancy. It solves a real product problem: research agents take time. If you only show a spinner, the user has no idea whether anything useful is happening."

Point at `thinking_tool`.

Say:

> "The thinking tool here is public status, not private chain-of-thought. It is a small note the agent is allowed to show the user."

Point at `search_tool.reason`.

Say:

> "The reason field explains why this search happened. It is not evidence. It is interpretability."

Padding:

> "This distinction matters. A reason tells me what the agent was trying to do. A citation tells me why I should believe the final claim."

Key line:

> "Reason explains the move. Citations prove the claim."

### 39-43: Highlights And Evidence

Open one `tool response`.

Say:

> "This is what Exa gives back: search results with highlights. The model does not need to read the whole web page here. It gets compact evidence it can use."

Padding:

> "This is also where search quality matters. If the evidence going into the model is bad, the structured output will still look clean, but it will be clean nonsense. Schemas validate shape; they do not validate truth by themselves."

> "That is why citations are part of the output contract. We want every important claim to carry a receipt."

### 43-47: Answer Payload And Zod

Point at `answer_tool Payload`.

Say:

> "This is the object crossing from model-land into app-land. The model commits this object through `answer_tool`."

Open `checkpoints/02-research-agent-ux/src/product-schemas.ts`.

Point at:

- `CompanyProspectusSchema`
- `ProductSummarySchema`
- `CitationSchema`
- `TraceEventSchema`

Say:

> "The app validates this with Zod before rendering. This is where normal software engineering starts again."

Padding:

> "A schema does not make the model perfect. But it gives your system a place to say yes or no. Without that, every downstream part of your app is forced to defensively parse English."

> "Once this object exists, the frontend is boring. It maps products to cards, citations to links, trace events to trace rows. That boringness is good."

### 47-50: Product UX

Point at rendered cards.

Say:

> "The output is now scannable. You can see the company summary, products, core technologies, users, news, and citations. This is a better research UX than one giant chat answer."

Padding:

> "This is the product taste I want to argue for. A lot of AI apps default to chat because chat is easy. But research is often not a conversation. Research is accumulation: rows, fields, notes, citations, decisions."

Key line:

> "A research assistant writes an answer. A research product creates a dataset."

Transition:

> "Now, checkpoint 2 handles one company. What happens when we want a table of many candidates?"

## 50-56: Checkpoint 3

Open `http://localhost:3003`.

Say:

> "Checkpoint 3 is the take-home architecture. I would not live-code this whole thing in a workshop. It is the same pattern stretched across multiple stages."

Point at stages:

- Schema Agent
- Prospecting Agent
- Research Agent
- Result Builder

Say:

> "The schema agent decides what fields and criteria we need. The prospecting agent finds candidate rows. The research agent fills in the fields with citations. The result builder turns that into deterministic app-owned rows."

Open `checkpoints/03-fake-websets/src/lib/run-pipeline.ts`.

Say:

> "This file is the whole flow. The important thing is that each stage commits typed state before the next stage uses it."

Padding:

> "People often hear multi-agent and imagine complexity. But the useful version is less mystical: split the work into stages, define the object each stage produces, validate it, and store it."

> "The reason this starts to look like Websets is that a table is a natural UI for repeated research. Each row is a candidate. Each column is either a field or a criterion. Each cell can have reasoning and citations."

Key line:

> "Multi-agent is not the point. Typed research state is the point."

## 56-60: Closing

Say:

> "We started with a chatbot. Then we gave it search. Then we forced it to return structured cited output. Then we rendered that output as a product UI. Finally, we looked at how the same pattern becomes a small table pipeline."

> "The three building blocks are prompt, tools, and schemas. The product move is blob text to inspectable research state."

> "Exa is useful here because agents need a strong search primitive. Highlights give compact context. Citations make the product auditable."

> "And my main ask is: when you build AI products, do not stop at a chat bubble. Ask what state the agent should create, and what UI would make that state useful."

CTA:

> "Exa is hiring in Singapore, San Francisco, and Zurich. If you like product engineering around agents, search infrastructure, or weird search problems over companies, people, code, papers, and the web, come talk to us."

## Emergency Padding Lines

Use these if you are ahead of time.

On blob text:

> "Blob text is fine for a human reading one answer. It is bad when the answer has to feed a product. The moment you need sorting, filtering, retrying, citations, or partial updates, you want state."

On schemas:

> "A schema is not just a TypeScript convenience. It is a product decision. It says what information is worth collecting and what the UI knows how to show."

On citations:

> "Citations are not only for academic correctness. They are product affordances. They let a user inspect, trust, reject, or correct the result."

On traces:

> "A trace is not a debug log only for engineers. For long-running research, it is also user experience. It tells the user the system is doing work and gives them a way to understand the final answer."

On multi-agent:

> "I would rather have one agent with a clear output contract than five agents passing vague prose to each other. The number of agents is less important than the boundaries between them."

On Exa:

> "For agents, search is not just retrieval. It is perception. It is how the model sees the live web."

## If You Are Still Short

Add one audience question at minute 20:

> "Quick show of hands: how many of you have built a tool-calling agent before?"

Then react:

> "Okay, so for people who have, checkpoint 1 will look simple, but I want you to pay attention to the output contract. For people who have not, checkpoint 1 is the whole core loop."

Add one audience question at minute 35:

> "How many of you have shipped an AI feature where the model output had to be parsed by the app?"

Then say:

> "That pain is basically what checkpoint 2 is trying to remove."

Add one audience question near checkpoint 3:

> "If you had to turn this into a product, would you want the final thing to be chat, a table, a Kanban board, or something else?"

Then say:

> "That is the right design question. The agent architecture should serve the state and UX you want."

## If You Are Running Long

Cut in this order:

1. Skip checkpoint 3 source files. Show only the UI and say it is take-home.
2. Skip opening `render-product.ts`.
3. Skip the detailed Exa framing.
4. Run only `research-citations` for checkpoint 1 and explain the first two files verbally.

Never cut:

- Checkpoint 1 structured output.
- Checkpoint 2 trace and answer payload.
- The line: "The interesting jump is blob text to inspectable research state."

