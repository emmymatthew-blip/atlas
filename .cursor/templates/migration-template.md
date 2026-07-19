# Migration Template

## Name

`YYYYMMDDHHMMSS_description`

## Why

## Schema changes

## Data backfill / transform

## Risk of data loss

## Rollback plan

## Deploy steps

1. 
2. 
3. 

## Prisma client notes

Bump `PRISMA_CLIENT_VERSION` in `src/lib/prisma.ts` if needed.

## Verification

- [ ] `prisma generate`
- [ ] migrate/push in target env
- [ ] smoke critical reads/writes
