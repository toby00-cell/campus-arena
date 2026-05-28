# CampusArena Monorepo

Multi-campus gaming & leaderboard platform for Nigerian universities.

> ⚠️ **This scaffold is generated as source files only.** It is not executed by the
> Lovable preview (which runs TanStack Start). Clone the repo locally and run it
> with the commands below.

## Stack

- **Monorepo:** Turborepo + pnpm workspaces
- **Backend:** NestJS 10, TypeORM, PostgreSQL 15, Redis 7, BullMQ, Socket.IO
- **Web:** Next.js 14 (App Router), Tailwind CSS, TanStack Query
- **Mobile:** Expo (React Native 0.74), Expo Router
- **Shared:** TypeScript types, ESLint, Prettier

## Layout

```
campusarena/
├── apps/
│   ├── api/          # NestJS backend
│   ├── web/          # Next.js 14 web app
│   └── mobile/       # Expo React Native app
├── packages/
│   ├── shared/       # Shared TS types & DTOs
│   ├── eslint-config/
│   └── tsconfig/
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

## Quick start (local)

```bash
# 1. Install
corepack enable && pnpm install

# 2. Start Postgres + Redis
docker compose up -d

# 3. Copy env files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env

# 4. Migrate database (creates users, universities, game_ratings, matches)
pnpm --filter @campusarena/api migration:run

# 5. Run everything
pnpm dev
```

API: http://localhost:4000 · Web: http://localhost:3000 · Mobile: `pnpm --filter mobile start`

## What's included in v0 scaffold

- Folder structure for all three apps
- NestJS bootstrap with `users`, `universities`, `game-ratings`, `matches` modules
- TypeORM entities + a single initial migration matching PRD §13
- Next.js 14 app skeleton with auth/profile/leaderboard route stubs
- Expo app skeleton with tab navigation stubs
- Docker Compose for Postgres + Redis
- Shared types package

Design reference (Stitch screens) lives in `/design-reference/`.
