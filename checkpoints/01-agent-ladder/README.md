# Checkpoint 1: Agent Ladder

The only real live-coding section. Each step lives in its own file:

```text
src/00-exa-js.ts                  -> exa.search(...) -> highlighted web results
src/01-chatbot.ts                  -> model call -> blob text
src/02-research-agent-text.ts      -> search_tool -> researched blob text
src/03-research-agent-citations.ts -> search_tool -> answer_tool({ items }) -> structured cited items
```

`src/agent-ladder.ts` is only the tiny switchboard for running the sequence.

Key lesson: tool calls make the model more capable, but structured outputs make the product more usable.

## Run

```bash
pnpm install
pnpm dev
```

Useful stage commands:

```bash
pnpm exa-js
pnpm chatbot
pnpm research-text
pnpm research-citations
```

## Smoke Test

```bash
pnpm smoke:live
```

## Required Env

These commands are live. Set:

```bash
OPENAI_API_KEY=...
EXA_API_KEY=...
```

The default live model is `gpt-4.1`.
