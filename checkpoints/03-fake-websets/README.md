# Checkpoint 3: Scalable Research Agent

This checkpoint is the coup de grace: the research-agent UX becomes a scalable, Websets-shaped architecture.

```text
Schema Agent      -> GeneratedSchema
Prospecting Agent -> CandidateDraft[] -> Candidate[]
Research Agent    -> EnrichmentDraft[] -> Enrichment[]
Result Builder    -> ResultRow[]
Run Page          -> traces + citations + final table + ding
```

Key lesson: multi-agent is not the point. Validated product state is the point.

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
