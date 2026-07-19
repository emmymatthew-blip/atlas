# Atlas AI Architecture

> Milestone 11 — AI Discovery Intelligence  
> Last updated: July 16, 2026

## Principles

1. **AI enhances discovery; it does not control everything.**
2. Ranking stays **human-readable**: location + interest + freshness + engagement + quality + AI relevance.
3. User actions are **never blocked** by AI — enrichment runs via a background job queue.
4. If OpenAI is unavailable, **local heuristics + hash embeddings** keep the product working.

## Feature layout

```
src/features/ai/
  components/     AssistantPanel, BusinessAiTools
  services/       provider, embeddings, tagging, quality, moderation,
                  preferences, enrichment, jobs, assistant, business AI, semantic search
  hooks/          useAssistant
  types/
  utils/          vector math, query understanding
```

UI never talks to OpenAI directly — only through `/api/v1/ai/*` → services.

## Models

| Model | Purpose |
|-------|---------|
| `ContentEmbedding` | Discovery vectors (`vector` JSON + optional pgvector column) |
| `UserEmbedding` | Preference vectors + readable preference profile |
| `DiscoveryEnrichment` | Tags, keywords, related categories, quality/spam/unsafe scores |
| `AiJob` | Background queue (`ENRICH_DISCOVERY`, `EMBED_USER`, `MODERATE_DISCOVERY`) |

Migration: `prisma/migrations/20260716250000_ai_embeddings` enables `vector` when available.

## Providers

| Mode | When | Behavior |
|------|------|----------|
| `local` | No `OPENAI_API_KEY` | Deterministic 384-d hash embeddings + lexicon NLU/tags |
| `openai` | Key present | `text-embedding-3-small` + `gpt-4o-mini` with local fallback on failure |

## Pipelines

### Discovery create

```
createDiscovery → enqueue ENRICH_DISCOVERY → tags/quality/moderation → content embedding
```

### Search

```
query → understandQuery → FTS + semantic ID expansion → hybrid rank (text + semantic + …)
```

Supports natural queries such as:

- “cheap places to eat tonight”
- “where can I repair my phone”
- “things happening this weekend”

### Feed

```
existing signals + AI relevance (user↔content cosine) + AI quality score
```

Weights (readable):

`location 0.24 + interest 0.20 + freshness 0.18 + engagement 0.10 + quality 0.12 + aiRelevance 0.16`

### Assistant

`POST /api/v1/ai/assistant` → intent/time/budget understanding → semantic candidates → reply + discoveries.

### Business tools

`POST /api/v1/ai/business` → improve description / categories / captions / promotions.

## Analytics events

- `ai_search_used`
- `ai_recommendation_clicked`
- `assistant_used`
- `recommendation_success`
- `ai_business_tool_used`

## Operations

- Drain queue: `PUT /api/v1/ai/events` (or rely on fire-and-forget after enqueue)
- Apply migration + enable pgvector on Supabase for production similarity indexes
