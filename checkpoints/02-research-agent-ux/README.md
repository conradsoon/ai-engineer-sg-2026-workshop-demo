# Checkpoint 2: UX of a Research Agent

This checkpoint turns structured research-agent output into an inspectable frontend:

```text
query -> thinking_tool({ stage, note })
      -> search_tool({ query, reason })
      -> answer_tool({ prospectus })
      -> trace + company prospectus + products + core technologies + citations
```

Key lesson: trace explains the run, citations prove facts, and structured state makes the result renderable.

## Run

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3002`.

The page polls the run while the agent works, so the trace appears before the final prospectus.

## Smoke Test

```bash
pnpm smoke:live
```

## Required Env

These commands are live. Set `OPENAI_API_KEY` and `EXA_API_KEY`.
