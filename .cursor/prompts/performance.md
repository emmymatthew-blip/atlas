# Prompt — Performance

Improve Atlas performance for a specific surface (feed, search, create, detail, geo).

Investigate:

- Network waterfalls
- Over-fetching / N+1 Prisma queries
- Large client bundles
- Unbounded lists
- Image/media weight
- Geo/provider call volume and caching

Propose:

- Measured or reasoned bottlenecks
- Prioritized fixes
- Cache / debounce / pagination opportunities
- Verification steps (before/after expectations)
