# Checkpoint 3: General Research Agent w/ Structured Outputs

This checkpoint turns the research-agent UX into a scalable, Websets-shaped architecture with structured outputs.

```text
Schema Agent      -> GeneratedSchema
Prospecting Agent -> CandidateDraft[] -> Candidate[]
Research Agent    -> EnrichmentDraft[] -> Enrichment[]
Result Builder    -> ResultRow[]
Run Page          -> traces + citations + final table + ding
```

Key lesson: multi-agent is not the point. Validated structured state is the point.

## Run

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3003`.

## Snapshot Smoke Test

```bash
pnpm smoke:snapshot
```

## Live Mode

Set `OPENAI_API_KEY` and `EXA_API_KEY`, then send `mode: "live"` to `/api/run`.

Small live smoke test:

```bash
pnpm smoke:live
```

This uses one search and one candidate to keep the test cheap.
