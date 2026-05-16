# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**CalaTube** is a Vietnamese short-story video platform that aggregates YouTube content via iframe embedding. No video files are stored — only metadata and YouTube IDs.

Two content types drive the entire data model:
- **Truyện đơn (single):** standalone video, no series relationship
- **Truyện nhiều tập (series):** multi-episode, grouped under a `series` record with ordered episodes

Design specs are in [CalaTube-Ideas.md](CalaTube-Ideas.md) and [CalaTube-Database.md](CalaTube-Database.md). [mockup.html](mockup.html) is the UI prototype.

## Stack

| Layer | Technology |
|---|---|
| Frontend | SvelteKit 2 + Tailwind CSS 4 + Svelte 5 |
| API | Fastify 4 (Node.js ESM) |
| Database | MySQL 8 + Drizzle ORM |
| Cache | Redis 7 |
| Package manager | pnpm 9 (workspaces) |

## Monorepo Structure

```
calatube/
├── apps/
│   ├── web/       # SvelteKit frontend (@calatube/web)
│   └── api/       # Fastify backend (@calatube/api)
└── packages/
    └── db/        # Shared Drizzle schema + client (@calatube/db)
```

## Commands

### Development

```bash
# Start all apps in parallel (API on :3000, web on :5173)
pnpm dev

# Start infrastructure (Postgres + Redis via Docker)
docker compose up -d
```

### Per-app dev
```bash
pnpm --filter @calatube/api dev    # tsx watch, reads ../../.env
pnpm --filter @calatube/web dev    # vite dev
```

### Database
```bash
pnpm db:push     # Push schema changes directly to DB (dev only)
pnpm db:studio   # Open Drizzle Studio at localhost:4983
pnpm db:seed     # Run packages/db/src/seed.ts
```

### Build & type-check
```bash
pnpm build                         # Build packages then apps
pnpm --filter @calatube/web check  # svelte-check (TypeScript + Svelte)
```

## Environment Setup

Copy `.env.example` to `.env` in the root. The API dev server loads it via `tsx --env-file=../../.env`. The web app reads env from `apps/web/.env` (Vite uses `PUBLIC_` prefix for browser-exposed vars).

```
DATABASE_URL=mysql://calatube:calatube@localhost:3306/calatube
REDIS_URL=redis://localhost:6379
API_PORT=3000
PUBLIC_API_URL=http://localhost:3000
# YOUTUBE_API_KEY=  (optional — only for duration/view count)
```

## Planned Auth Architecture (Phase 2 — in progress)

JWT stateless auth with refresh token rotation:
- **Access token**: 15min JWT signed with `JWT_SECRET`, sent as `Authorization: Bearer <token>` header
- **Refresh token**: 7-day UUID stored in DB (`refresh_tokens` table) + `HttpOnly; SameSite=Lax` cookie scoped to `Path=/api/auth/refresh`
- **Web client**: stores `accessToken` in a Svelte 5 runes class (`$lib/auth.svelte.ts`) + `sessionStorage` (cleared on tab close). Auto-refreshes on 401.
- **CORS**: `credentials: true` required — already set in `src/index.ts`
- Add `JWT_SECRET` to your `.env` (see `.env.example`)

Protected API routes will use `{ preHandler: [app.authenticate] }`. The `authenticate` decorator is registered via `registerAuth(app)` in `src/lib/auth.ts`.

## Architecture

### API (`apps/api`)

Fastify app wired in `src/index.ts`. Each resource is a Fastify plugin registered under `/api/<resource>`. Admin routes live under `/api/admin/<resource>` in `src/routes/admin/`.

Utility modules:
- `src/lib/redis.ts` — `cached(key, ttlSeconds, fn)` wrapper and `invalidate(...keys)` helper
- `src/lib/youtube.ts` — `extractYoutubeId`, `embedUrl`, `thumbnailUrl`, `fetchOEmbed`
- `src/lib/slug.ts` — slug generation via `slugify`

Caching pattern: public read routes call `cached(key, ttl, dbQuery)`. Admin write routes call `invalidate(affectedKeys)` after mutations.

### Web (`apps/web`)

SvelteKit with file-based routing under `src/routes/`:
- `/` — homepage (latest videos + genre sections)
- `/xem/[slug]` — video player
- `/series/[slug]` — series page
- `/the-loai/[slug]` — genre browse
- `/tim-kiem` — search
- `/admin` — admin CRUD (videos, series, genres, channels, tags)

All API calls go through `src/lib/api.ts`, which exports a typed `api` object and all shared TypeScript interfaces. Reusable UI components: `Navbar.svelte`, `SeriesCard.svelte`, `VideoCard.svelte`.

Phase 2 auth/social routes (`/dang-nhap`, `/dang-ky`, `/tai-khoan`) and their components (`Comments.svelte`, `FavoriteButton.svelte`, `FollowButton.svelte`, `auth.svelte.ts`) are not yet implemented.

### Database (`packages/db`)

Single schema file at `src/schema.ts`. Exported via `src/index.ts` as `{ db, ...schema }`. The `db` object is a Drizzle instance with the full schema attached (enables relational queries).

## Database Design Decisions

- **`videos.type`** is `'single'` or `'series'`; a `CHECK` constraint (`chk_series_consistency`) enforces that `series_id` and `series_order` are set if and only if `type = 'series'`
- **`series.total_episodes`** is kept in sync by a MySQL trigger on `videos` — never update it manually (trigger must be applied via raw SQL after `db:push`)
- Primary keys use `INT AUTO_INCREMENT` for faster joins and smaller indexes
- `view_count` must be batch-updated via Redis to avoid write storms — never increment per-request directly in MySQL
- Full-text search uses a `FULLTEXT` index on `(title, description)` — applied to both `videos` and `series` tables; queries use `MATCH...AGAINST ... IN NATURAL LANGUAGE MODE`

## YouTube Integration

- Embed URL: `https://www.youtube-nocookie.com/embed/{youtube_id}?rel=0&modestbranding=1`
- Thumbnail: `https://img.youtube.com/vi/{youtube_id}/maxresdefault.jpg`
- Use `fetchOEmbed` (no API key) for title/author; use YouTube Data API v3 only if duration or original view counts are needed

## Redis Cache TTLs

- Homepage, genre lists: 5 minutes
- Series pages, video detail: 10 minutes
- Invalidate on any admin create/update/delete

## UI Conventions

- Dark mode first (`#080810` background, purple `#7c3aed` and pink `#ec4899` accents)
- Responsive video grid with lazy-loaded thumbnails
- Series player shows "Tập X/Y" with Prev/Next episode navigation

## Development Phases

- **Phase 1 (MVP):** Homepage, video player, series pages, basic search, admin CRUD — done
- **Phase 2:** User auth, favorites, watch history, series following, comments ← current
- **Phase 3:** PWA, push notifications, personalized recommendations
