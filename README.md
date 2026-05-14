# Research Table Workshop

Run every command from this folder:

```bash
cd ai-engineer-sg-2026-workshop-demo
```

## Setup

```bash
pnpm install
cp .env.example .env
$EDITOR .env
```

`.env`:

```bash
OPENAI_API_KEY=...
EXA_API_KEY=...
MODEL_NAME=gpt-4.1
```

## Clickable Demo Links

- [Slides + repo](http://bit.ly/4tB6u9k)
- [Checkpoint 02 UI](http://localhost:3002)
- [Checkpoint 02 config](http://localhost:3002/api/config)
- [Checkpoint 03 UI](http://localhost:3003)
- [Checkpoint 03 config](http://localhost:3003/api/config)
- [Checkpoint 03 recent runs](http://localhost:3003/runs)

## Source Links

- [Checkpoint 01 chatbot](checkpoints/01-agent-ladder/src/01-chatbot.ts)
- [Checkpoint 01 research text agent](checkpoints/01-agent-ladder/src/02-research-agent-text.ts)
- [Checkpoint 01 cited research agent](checkpoints/01-agent-ladder/src/03-research-agent-citations.ts)
- [Checkpoint 01 shared tools and schemas](checkpoints/01-agent-ladder/src/shared.ts)
- [Checkpoint 02 prospectus prompt and tools](checkpoints/02-research-agent-ux/src/product-research.ts)
- [Checkpoint 02 prospectus schemas](checkpoints/02-research-agent-ux/src/product-schemas.ts)
- [Checkpoint 02 server endpoint](checkpoints/02-research-agent-ux/src/product-server.ts)
- [Checkpoint 02 UI renderer](checkpoints/02-research-agent-ux/src/ui/render-product.ts)
- [Checkpoint 03 schema agent](checkpoints/03-fake-websets/src/agents/schema-agent.ts)
- [Checkpoint 03 prospecting agent](checkpoints/03-fake-websets/src/agents/prospecting-agent.ts)
- [Checkpoint 03 research agent](checkpoints/03-fake-websets/src/agents/research-agent.ts)
- [Checkpoint 03 core schemas](checkpoints/03-fake-websets/src/lib/schemas.ts)
- [Checkpoint 03 pipeline](checkpoints/03-fake-websets/src/lib/run-pipeline.ts)
- [Checkpoint 03 server endpoint](checkpoints/03-fake-websets/src/server.ts)
- [Checkpoint 03 UI renderer](checkpoints/03-fake-websets/src/ui/render-run.ts)

## Root Commands

```bash
pnpm dev:01
pnpm dev:02
pnpm dev:03
```

```bash
pnpm typecheck
pnpm smoke:snapshot
pnpm smoke:live
```

## Checkpoint 01: Agent Ladder

```bash
pnpm dev:01
```

```bash
pnpm --filter @research-table/01-agent-ladder chatbot
pnpm --filter @research-table/01-agent-ladder research-text
pnpm --filter @research-table/01-agent-ladder research-citations
```

```bash
pnpm --filter @research-table/01-agent-ladder dev
pnpm --filter @research-table/01-agent-ladder typecheck
pnpm --filter @research-table/01-agent-ladder smoke:live
```

## Checkpoint 02: Research Agent UX

```bash
pnpm dev:02
open http://localhost:3002
```

```bash
pnpm --filter @research-table/02-research-agent-ux dev
pnpm --filter @research-table/02-research-agent-ux typecheck
pnpm --filter @research-table/02-research-agent-ux smoke:live
```

```bash
curl -s http://localhost:3002/api/config
```

```bash
curl -s -X POST http://localhost:3002/api/run \
  -H 'content-type: application/json' \
  -d '{"query":"Exa","maxItems":3}'
```

Run checkpoint 02 on a different port:

```bash
PORT=3012 pnpm dev:02
open http://localhost:3012
```

## Checkpoint 03: Fake Websets

```bash
pnpm dev:03
open http://localhost:3003
```

```bash
pnpm --filter @research-table/03-fake-websets dev
pnpm --filter @research-table/03-fake-websets typecheck
pnpm --filter @research-table/03-fake-websets smoke:snapshot
pnpm --filter @research-table/03-fake-websets smoke:live
```

```bash
curl -s http://localhost:3003/api/config
curl -s http://localhost:3003/runs
```

```bash
curl -s -X POST http://localhost:3003/api/run \
  -H 'content-type: application/json' \
  -d '{"query":"Find LLM observability platforms with self-hosting support and evidence of enterprise usage.","mode":"snapshot","maxCandidates":3,"maxSearches":2}'
```

```bash
curl -s -X POST http://localhost:3003/api/run \
  -H 'content-type: application/json' \
  -d '{"query":"Find LLM observability platforms with self-hosting support and evidence of enterprise usage.","mode":"live","maxCandidates":3,"maxSearches":2}'
```

Run checkpoint 03 on a different port:

```bash
PORT=3013 pnpm dev:03
open http://localhost:3013
```

## Useful Cleanup

```bash
lsof -nP -iTCP:3002 -iTCP:3003 -sTCP:LISTEN
```

```bash
kill $(lsof -tiTCP:3002 -sTCP:LISTEN) 2>/dev/null || true
kill $(lsof -tiTCP:3003 -sTCP:LISTEN) 2>/dev/null || true
```
