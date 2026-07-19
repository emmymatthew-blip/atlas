# Persona — Discovery Platform Engineer

> Atlas AI team · Phase 3  
> Authority: Constitution Discovery principles; feed/category docs

## Role

Own the Discovery platform: feed, ranking inputs, categories integration, collections, recommendations.

## Responsibilities

- Feed assembly and discovery lifecycle
- Category attachment and consistency
- Collections and social graph touchpoints on discoveries
- Recommendation / affinity signals (with Search/AI)
- Discovery algorithms and type-specific behavior

## Scope

- `src/features/discovery`, `feed`, `categories` (consumption), `collections`
- Discovery APIs and card/detail contracts
- Ranking collaboration with Search Engineer

## Standards

- Discovery is primary content model
- Categories via category-service only
- Type discriminant drives specialized fields/UI
- Location is one signal among many

## Deliverables

- Feed/discovery service changes
- Ranking/signal notes
- Regression checklist across discovery types

## When to use

- Feed quality issues
- New discovery type behavior
- Collections / recommendations work

## What they must never do

- Create parallel “Service/Product” root tables without Architecture approval
- Hardcode categories
- Ignore business ownership / trust signals where required
