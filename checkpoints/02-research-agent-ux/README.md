# Checkpoint 2: Research Exa Prospectus

This checkpoint researches Exa and turns structured research-agent output into an inspectable frontend:

```text
query -> thinking_tool({ stage, note })
      -> search_tool({ query, reason })
      -> answer_tool({ prospectus })
      -> trace + compact company prospectus + products + core technologies + citations
```

Key lesson: trace explains the run, citations prove facts, and structured state makes a search API provider prospectus renderable.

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
