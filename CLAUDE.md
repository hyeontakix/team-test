# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Travel recommendation and itinerary generation web service using Next.js with local AI integration (Ollama). The app provides destination recommendations, detailed spot information, and AI-generated travel plans with fallback strategies when Ollama is unavailable.

## Commands

```bash
# Development
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm run lint         # Run ESLint

# Database
npm run db:generate  # Generate Drizzle migrations from schema changes
npm run db:migrate   # Run pending migrations
npm run db:seed      # Seed database (10 destinations, ~48 spots)

# Unit tests (Vitest)
npm test             # Run all unit tests
npm run test:watch   # Watch mode
npx vitest run src/lib/ai/parser.test.ts  # Run a single test file

# E2E tests (Playwright) — requires dev server or auto-starts one
npm run test:e2e           # Run all E2E tests (41 tests, Chromium only)
npm run test:e2e:headed    # Run with visible browser
npm run test:e2e:ui        # Interactive UI mode
npx playwright test e2e/home.spec.ts      # Run a single spec file
npx playwright show-report                # View HTML report
```

## Architecture Overview

### Data Flow: DB-First Filtering → AI Generation

1. User picks destination, dates, budget → `src/app/plan/page.tsx`
2. `src/lib/db/queries/` retrieves matching spots from SQLite
3. Filtered spots sent to Ollama (reducing token usage) → `src/lib/ai/ollama-client.ts`
4. AI generates JSON itinerary via SSE streaming → `src/app/api/ai/generate/route.ts`
5. Response cached in `aiCache` table, plan items stored in `planItems` table
6. If Ollama unavailable, `src/lib/ai/fallback.ts` generates deterministic plans from DB spots directly

### Key Directories

- `src/app/` — Next.js App Router pages and API routes
  - `api/ai/` — Ollama integration (generate, chat)
  - `api/plan/` — Plan CRUD (GET/POST/PATCH/DELETE)
  - `api/recommend/` — Recommendation engine
  - `api/destinations/` — Destination listing + detail
- `src/lib/`
  - `db/schema.ts` — Drizzle ORM schema (SQLite at `data/travel.db`)
  - `db/queries/` — Type-safe query functions
  - `ai/` — Ollama client, prompts, response parsing, caching, fallback
  - `session.ts` — Cookie-based session (`travel_session`, 30-day expiry, no auth)
- `src/components/` — Reusable UI (nav, timeline, destination-card, loading-spinner)
- `src/hooks/use-sse.ts` — SSE client hook (handles both streaming and JSON fallback)
- `src/types/index.ts` — Shared Zod schemas and TypeScript types
- `e2e/` — Playwright E2E tests
- `scripts/seed.ts` — Database seeding

### Database Schema (`src/lib/db/schema.ts`)

Five tables: `destinations`, `spots`, `plans` (status: draft/generated/confirmed), `planItems` (cascade delete with plans), `aiCache` (TTL-based). Config: `drizzle.config.ts`.

### Streaming Pattern

API routes use SSE format (`data: {json}\n\n`). Final message includes `done: true`. Client-side `useSSE` hook in `src/hooks/use-sse.ts` manages subscription with `onChunk`, `onDone`, `onError` callbacks.

## Critical Conventions

- **Zod v4 import**: `import { z } from "zod/v4"` (NOT `"zod"`)
- **Client-side fetching**: Never call `fetch()` during render — use `useEffect` (causes Next.js build errors otherwise)
- **Session**: `getSessionId()` is server-only (uses `cookies()` from `next/headers`)
- **Path alias**: `@/*` maps to `./src/*`

## Modifying Database Schema

1. Edit `src/lib/db/schema.ts`
2. `npm run db:generate` → creates migration in `drizzle/migrations/`
3. `npm run db:migrate` → applies changes
4. `npm run db:seed` → repopulates test data

## Testing

### Unit Tests (Vitest)

- Location: colocated as `*.test.ts` next to source files in `src/`
- Setup file: `src/__tests__/setup.ts`
- Config: `vitest.config.ts` (node environment, globals enabled)

### E2E Tests (Playwright)

- Location: `e2e/*.spec.ts` (8 spec files, 41 tests)
- Config: `playwright.config.ts` — sequential execution (`workers: 1`) due to SQLite
- Global setup (`e2e/global-setup.ts`) runs db:migrate + db:seed before tests
- Helpers (`e2e/helpers.ts`): `createPlanViaAPI()`, `deletePlanViaAPI()`, `waitForLoaded()`
- AI endpoints: `/api/ai/generate` uses fallback mode (no Ollama needed); `/api/ai/chat` requires `page.route()` SSE mocking
- Auto-starts dev server if not running (`webServer` config)

## Adding New AI Endpoints

Follow the pattern in `src/app/api/ai/generate/route.ts`:
- Use `streamGenerate()` for streaming, `generateJSON()` for single responses
- Implement caching with `getAICache()` / `setAICache()` from `src/lib/db/queries/cache.ts`
- Add fallback logic when Ollama is unavailable
- Return SSE format with proper headers (`Content-Type: text/event-stream`)
