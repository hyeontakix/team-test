# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Travel recommendation and itinerary generation web service using Next.js with local AI integration (Ollama). The app provides destination recommendations, detailed spot information, and AI-generated travel plans with fallback strategies.

## Quick Commands

```bash
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Drizzle migrations from schema changes
npm run db:migrate   # Run pending migrations
npm run db:seed      # Seed database with initial destinations and spots
```

## Architecture Overview

### Data Flow: DB-First Filtering → AI Generation

1. **Destination/Spot Selection**: User picks destination, dates, budget
2. **Database Filtering**: `src/lib/db/queries/` retrieves all matching spots from database
3. **AI Prompt Building**: Filtered spots sent to AI (not all data), reducing token usage
4. **AI Generation**: Ollama generates JSON-formatted itinerary via streaming
5. **Cache & Storage**: Response cached in `aiCache` table, plan items stored in `planItems` table

### Key Directories

- `src/app/` — Next.js App Router pages and API endpoints
  - `api/ai/` — Ollama integration (generate, chat)
  - `api/destinations/` — Destination API
  - `api/recommend/` — Recommendation engine
  - `api/plan/` — Plan generation endpoint (main AI entry point)
  - `destinations/`, `plan/`, `my/` — Page routes
- `src/lib/`
  - `db/` — Database schema, queries, migrations
  - `ai/` — Ollama client, prompts, parsing, caching, fallback generation
  - `session.ts` — Cookie-based session management (no auth)
- `src/components/` — Reusable UI components
- `src/hooks/` — Custom hooks (e.g., `use-sse.ts` for streaming)
- `scripts/seed.ts` — Database seeding script

### Database Schema

Located in `src/lib/db/schema.ts`:

- **destinations** — Tourist destinations (name, region, budget, tags)
- **spots** — Attractions/restaurants within destinations (type, price, duration)
- **plans** — Travel itineraries (title, dates, budget, status: draft/generated)
- **planItems** — Individual activities in a plan (day, time, cost, notes)
- **aiCache** — Cached AI responses with request hash and TTL

Drizzle ORM config: `drizzle.config.ts` (SQLite at `data/travel.db`)

## Important Implementation Details

### AI Integration (Ollama)

- **Model**: `llama3:8b` at `http://localhost:11434`
- **Location**: `src/lib/ai/ollama-client.ts`
- **Modes**:
  - `generateJSON()` — Single request, JSON response
  - `streamGenerate()` — Streaming responses for real-time UI updates
  - `checkOllamaHealth()` — Validates Ollama availability
- **Fallback**: If Ollama unavailable, `generateFallbackPlan()` from `src/lib/ai/fallback.ts` uses database spots directly
- **Prompts**: System prompts in `src/lib/ai/prompts/`

### Caching Strategy

- Cache key: Hash of request parameters (destination, dates, budget, travelers, preferences)
- TTL: 24 hours (configurable in `setAICache()`)
- Queries: `src/lib/db/queries/cache.ts`
- Avoids redundant AI calls for identical requests

### Session Management

- Cookie-based, no authentication
- `getSessionId()` in `src/lib/session.ts` creates/retrieves session cookie
- 30-day expiry; used to scope plans per user

### Streaming API Responses

- Plan generation endpoint uses Server-Sent Events (SSE) format
- Chunks sent as `data: {json}\n\n`
- Final message includes `done: true` and full plan object
- Client-side: `src/hooks/use-sse.ts` handles streaming subscription

### Zod Validation

- **Import**: `import { z } from "zod/v4"` (NOT `"zod"` — version 4 specific)
- Used for response parsing and type validation
- Parser functions in `src/lib/ai/parser.ts`

## Development Notes

### Modifying Database Schema

1. Edit `src/lib/db/schema.ts`
2. Run `npm run db:generate` to create migration in `drizzle/migrations/`
3. Run `npm run db:migrate` to apply changes
4. Optionally run `npm run db:seed` to repopulate test data

### Adding New AI Endpoints

- Follow pattern in `src/app/api/ai/generate/route.ts`
- Use `streamGenerate()` for streaming, `generateJSON()` for single responses
- Implement caching with `getAICache()` / `setAICache()`
- Add fallback logic if Ollama unavailable
- Return proper headers (`Content-Type`, `Cache-Control`)

### Client-Side Data Fetching

- Do NOT call `fetch()` during component render (causes build errors)
- Use `useEffect` hook with proper cleanup
- See `src/hooks/use-sse.ts` for streaming pattern
- Session ID available via `getSessionId()` on server only

### Linting

- ESLint configured with Next.js rules
- Run: `npm run lint`
- Fix issues before committing

## Building & Deployment

- Production build: `npm run build` (creates `.next/`)
- Start server: `npm start`
- Environment: Requires Ollama running locally for full features (graceful fallback if unavailable)

## Debugging Tips

- Check Ollama health: `curl http://localhost:11434/api/tags` should return available models
- Database queries use Drizzle ORM syntax (type-safe SQL builder)
- SSE streams: Check browser DevTools Network tab for `event-stream` responses
- Cache misses: Query `aiCache` table to verify cache keys match expected parameters
