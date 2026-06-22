# NAVIGRO AI

AI-powered supermarket navigation and shopping assistant — find products, plan routes through the store, manage shopping lists and missions, and chat with a Gemini-powered copilot.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied to `/api`)
- `pnpm --filter @workspace/navigro run dev` — run the frontend (port 19987, proxied to `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `GEMINI_API_KEY` — Direct Google Gemini API key

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, Shadcn UI, Wouter routing
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: Google Gemini 2.5 Flash (streaming SSE chat), direct API key
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for API contract
- `lib/db/src/schema/` — all DB table definitions (categories, products, cart, shoppingLists, missions, storeSections)
- `lib/db/src/schema/index.ts` — barrel exports for all tables
- `lib/integrations-gemini-ai/` — Gemini AI client (direct key, not proxy)
- `artifacts/api-server/src/routes/` — all Express route handlers
- `artifacts/navigro/src/pages/` — all 8 frontend pages
- `lib/api-client-react/src/generated/api.ts` — React Query hooks (generated)
- `lib/api-zod/src/generated/api.ts` — Zod schemas (generated)

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed hooks + Zod validators on both client and server
- Gemini integration uses direct `GEMINI_API_KEY` (not the Replit AI proxy), so `@google/genai` must be installed as a runtime dep in api-server
- SSE streaming for AI chat: raw `fetch + ReadableStream` on the client (not the generated hook which doesn't support streaming)
- Store map is SVG-based, driven by `store_sections` table (each section has x/y/width/height)
- `@google/*` is in esbuild's external list — so `@google/genai` must be in api-server's `dependencies` (not just the gemini lib)

## Product

8 fully working pages:
- **/** Home — smart search, featured/trending products, quick-launch missions, live shopper stats
- **/search** — real-time search with category + stock filters, product grid
- **/map** — interactive 2D SVG store map with 12 colour-coded aisles, click to inspect
- **/cart** — smart cart with budget progress, savings display, quantity controls
- **/lists** — shopping lists, create/delete, check items off
- **/missions** — mission cards (weekly_grocery, party, weight_loss, bodybuilding, festival, baby_care, family) auto-populated with relevant items
- **/assistant** — full-screen Gemini AI copilot chat with streaming responses
- **/insights** — store stats dashboard with popular aisles heatmap

## Gotchas

- After adding new route files, the api-server must be **restarted** (it builds on start)
- `conversations` / `messages` tables are exported without the `Table` suffix (from the template); all other tables use the `Table` suffix convention
- When the DB schema changes, run `pnpm --filter @workspace/db run push` before restarting the server
- Seeding: categories and products are populated via `executeSql` in the code_execution sandbox

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
