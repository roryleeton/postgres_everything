# postgres-everything

An experiment in how far a single Postgres instance can substitute for services normally
outsourced to third parties — queues, caches, full-text search, cron, pub/sub, vector search,
and more — behind a Next.js frontend and a NestJS API.

Capability modules (queue/cache/search/cron/realtime/vector) are added one at a time as the
project progresses. See [`BOILERPLATE.md`](./BOILERPLATE.md) for the rationale behind every
scaffolding decision, and [`CLAUDE.md`](./CLAUDE.md) for architecture notes and conventions.

## Stack

- **Frontend**: Next.js (App Router)
- **API**: NestJS
- **Database**: Postgres, accessed via Drizzle ORM
- **Monorepo**: pnpm workspaces (`apps/*`, `packages/*`)

## Getting started

### Prerequisites

- Node.js
- pnpm via corepack: `corepack enable && corepack prepare pnpm@latest --activate`
- Docker (for Postgres, or to run the whole stack in containers)

### Run with Docker

```
docker compose up
```

This starts Postgres (`5432`), the API (`3001`), the web app (`3000`), and Adminer (`8080`).

### Run on the host

```
pnpm install
cp .env.example .env   # adjust DATABASE_URL etc. as needed
pnpm build              # builds packages/shared, then api and web, in that order
pnpm dev                 # runs web + api dev servers in parallel
```

### Database migrations

```
pnpm --filter @postgres-everything/api db:generate   # generate a migration from src/db/schema.ts
pnpm --filter @postgres-everything/api db:migrate    # apply migrations against DATABASE_URL
```

## Project structure

```
apps/
  api/      # NestJS API
  web/      # Next.js frontend
packages/
  shared/   # Types/schemas shared by web and api
```

There is no lint or test tooling configured yet.
