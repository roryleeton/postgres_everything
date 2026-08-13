# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project purpose

This repo tests how far Postgres can substitute for services normally outsourced to third parties (queues, caches, full-text search, cron, pub/sub, vector search, etc.), using a Next.js frontend and a NestJS API against a single Postgres instance. It is currently boilerplate only: a working Next.js ↔ NestJS ↔ Postgres round trip and a Docker environment, with no capability modules (queue/cache/search/cron/realtime/vector) implemented yet — those are added one at a time as the project progresses. See `BOILERPLATE.md` for the full rationale behind every scaffolding decision.

## Commands

Package manager is **pnpm** via corepack (`corepack enable && corepack prepare pnpm@latest --activate` if pnpm isn't on PATH).

```
pnpm install                                   # install all workspace deps
pnpm dev                                       # run web + api dev servers in parallel
pnpm build                                     # build shared, then api and web (must run in this order)

pnpm --filter @postgres-everything/api dev     # api only (nest start --watch, port 3001)
pnpm --filter @postgres-everything/web dev     # web only (next dev, port 3000)
pnpm --filter @postgres-everything/shared build --watch   # rebuild shared types on change

pnpm --filter @postgres-everything/api db:generate   # generate a Drizzle migration from src/db/schema.ts
pnpm --filter @postgres-everything/api db:migrate    # apply migrations against DATABASE_URL

docker compose up                              # postgres:5432, api:3001, web:3000, adminer:8080
```

There is no lint or test tooling configured in this repo yet — don't invent `pnpm lint`/`pnpm test` commands.

**Build order matters**: `apps/api` and `apps/web` both depend on `@postgres-everything/shared`'s *compiled* output (`dist/`, not the TS source), because each app's own build tool (`nest build`, `next build`) resolves workspace packages through `node_modules` and expects `main`/`types` to point at built files. Run `pnpm --filter @postgres-everything/shared build` (or the root `pnpm build`) before building/running `api` or `web` after a fresh clone or after editing `packages/shared`.

## Architecture

**Monorepo**: pnpm workspaces, no Turborepo/Nx. `apps/*` and `packages/*` per `pnpm-workspace.yaml`. Cross-package deps use `workspace:*`.

- `packages/shared` — types/zod schemas shared by `web` and `api` (currently just `HealthResponse`). Built with `tsc` to `dist/`; add new shared contracts here, not ad-hoc duplicated types in each app.
- `apps/api` — NestJS. `AppModule` (`src/app.module.ts`) wires `ConfigModule` (global env), `DbModule`, and one feature module per capability (currently only `HealthModule`). New capabilities should follow the same pattern: a module under `src/modules/<name>/` registered in `app.module.ts`.
- `apps/web` — Next.js App Router, currently a single server component (`src/app/page.tsx`) that fetches the API's `/health` endpoint. No client-side state/routing conventions established yet.

**Database access (`apps/api/src/db/`)**: `db.module.ts` is a `@Global()` Nest module providing a Drizzle `NodePgDatabase` under the injection token `DB` (built from a `pg.Pool` using `DATABASE_URL`). Being global means any module can `@Inject(DB)` without importing `DbModule`. Table definitions go in `schema.ts` (currently empty — add tables there, then `db:generate` + `db:migrate`). `drizzle.config.ts` points `drizzle-kit` at `schema.ts` and `src/db/migrations/`.

**Drizzle gotcha**: on the `node-postgres` driver (used here), `db.execute(sql\`...\`)` returns the raw `pg.QueryResult` — destructure `{ rows }`, don't treat the result as a bare array. (The `postgres.js` driver behaves differently and returns rows directly — don't assume parity if code or docs elsewhere use that driver.)

**Docker (`docker-compose.yml`)**: Postgres runs the vanilla `postgres:16` image — no extensions pre-installed. When a capability needs one (e.g. `pgvector`, `pg_cron`), add a `docker/postgres/Dockerfile` at that point rather than pre-installing extensions speculatively; `pg_cron` additionally needs `shared_preload_libraries` set via the postgres `command:` in the compose file, not just `CREATE EXTENSION`. `api`, `web`, and a `shared` watcher service (`pnpm --filter shared dev`, i.e. `tsc --watch`) each build from the root `Dockerfile` (context `.`, so the whole workspace/lockfile is visible) and run their own `pnpm install` inside the image — they do **not** reuse host `node_modules`. Source is bind-mounted for hot reload, but each service's own `node_modules` dirs are shadowed with anonymous volumes so the bind mount doesn't stomp on the container's install; `packages/shared/dist` is a named volume (`shared_dist`) shared by all three so `api`/`web` see the watcher's rebuilds. `packageManager` is pinned in the root `package.json` so `corepack enable` doesn't fetch a different pnpm version on every image build.

**Don't bind-mount host `node_modules` into a container running as root** (the earlier approach, since abandoned) — files it creates under `dist/`/`.next/` end up root-owned on the host and the host user can't rebuild until they `sudo chown` them back. If you ever see `EACCES: permission denied, unlink ...` on a build output directory, that's what happened; `sudo chown -R $(whoami):$(whoami) <dir>` fixes it.

**pnpm build-script allowlist**: `pnpm-workspace.yaml` has an `allowBuilds` block approving postinstall scripts for `@nestjs/core` and `esbuild` (pnpm blocks postinstall scripts by default). If a new dependency's postinstall gets silently skipped, it'll show up as `[ERR_PNPM_IGNORED_BUILDS]` on install and need adding there.

**TypeScript**: pinned to exactly `6.0.3` (not a caret range) across all three packages, deliberately below the `7.0` native (Go-ported) compiler — that's a genuine architecture change and several tools here (`@nestjs/cli`, `tsx`, `drizzle-kit`) weren't verified against it. `apps/api` and `packages/shared` use `module`/`moduleResolution: "NodeNext"` (not the deprecated `"node"`/`node10`); `apps/web` already used `"bundler"`, which was never deprecated. Neither package sets `"type": "module"` in `package.json`, so under `NodeNext` their `.ts` files still resolve as CommonJS and relative imports don't need `.js` extensions — don't add them.
