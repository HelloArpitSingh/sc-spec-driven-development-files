# MVP Plan — Roadmap Phases 2–5

Status: Groups 1–9 are implemented on the `mvp` branch. Group 10 lists follow-ups that are deliberately not in the MVP.

## Group 1 — Database Foundation

1. Install `better-sqlite3` (pin exact version, no `^`) and `@types/better-sqlite3`
2. Create `src/db/index.ts`: opens the SQLite file (path from `DATABASE_PATH`, default `data/agentclinic.db`), enables foreign keys, runs migrations and seeds; `:memory:` supported for tests
3. Create `src/db/migrate.ts`: applies numbered `.sql` files from `src/db/migrations/` in order, each in a transaction, tracked in a `migrations` table
4. Open the database at server boot (`src/index.tsx` calls `getDb()` before `serve`) so migration failures surface at startup, not on the first request
5. Add `"db:reset"` script (`src/db/reset.ts`): delete DB, migrate, seed. Refuses to run when `NODE_ENV=production`; prints a clear message if the file is locked
6. Add `/data` to `.gitignore`

## Group 2 — Agents & Ailments (Phase 2)

7. Migration `001`: `agents`, `ailments`, `agent_ailments` (join)
8. Seed a handful of fictional agents (name, model type, free-text status) and ailments, linked many-to-many. Seeding runs only when **all** base tables (agents, ailments, therapies, therapists) are empty
9. Typed queries in `src/db/queries.ts` (single module for the MVP; see Decisions)
10. `GET /agents` — list; `GET /agents/:id` — profile with presenting complaints and recommended therapies; unknown/invalid id → 404
11. `GET /ailments` — list with recommended therapies
12. Nav links in `<Header>`

## Group 3 — Therapies Catalog (Phase 3)

13. Migration `002`: `therapies`, `ailment_therapies` (join)
14. Seed therapies and map each ailment to one or more therapies
15. `GET /therapies` — list
16. Show recommended therapies on `/ailments` and on the agent profile

## Group 4 — Appointment Booking (Phase 4)

17. Migration `003`: `therapists` (id, name, specialty) and `appointments` (agent, therapist, scheduled_at, status ∈ scheduled/completed/cancelled)
18. Migration `004`: unique index on `(therapist_id, scheduled_at)` where `status = 'scheduled'`
19. Seed a few therapists
20. Booking form on `/agents/:id` posting to `POST /agents/:id/appointments#book`
21. Validation: therapist exists; `scheduled_at` strictly matches `YYYY-MM-DDTHH:MM`, is a real calendar date and is in the future (server-local wall-clock time). On error → 400, form re-rendered with values and linked error messages
22. Slot already taken → 409 with an error on the date field
23. Success → 303 redirect (PRG) to `GET /appointments/:id` confirmation

## Group 5 — Staff Dashboard (Phase 5)

24. `GET /dashboard` with counts: agents, open appointments, ailments in flight (definitions in requirements.md)
25. Read-only tables: appointments, agents, ailments (with affected-agent counts via a single `GROUP BY` query)
26. Dashboard link in `<Header>` (no auth in MVP)

## Group 6 — Build & Runtime

27. ESM project: `"type": "module"`, relative imports use `.js` extensions
28. `npm run build` = `tsc` plus copying `src/db/migrations` to `dist/db/migrations`; `node dist/index.js` run from the project root must serve all routes
29. `PORT` environment variable overrides the default port 3000

## Group 7 — UX & Accessibility Baseline

30. `<Layout>` takes `title` and `path`; every page has its own `<title>`; nav marks the current page with `aria-current="page"`
31. Shared `DataTable` component: hidden caption, `scope="col"` headers, focusable scroll region
32. Empty states for list pages; styled 404 page rendered inside the layout
33. Booking form errors linked with `aria-describedby`, prefixed "Error:"; single `<main>` landmark per page
34. Appointment times shown in a readable format inside `<time datetime>`; statuses capitalized
35. CSS: 44px tap targets, `.visually-hidden` utility, tokens for radius, font sizes and tap size

## Group 8 — Tests

36. Vitest tests (in-memory DB via `openDb(":memory:")` and `createApp(() => db)`) for migrations (count read from disk), seed guard, queries, every route, booking validation and conflicts, escaping, dashboard counts, and the UX baseline in Group 7
37. Keep tests independent of seed row counts where practical; assertions that name seed rows (e.g. "Atlas") are acceptable for now

## Group 9 — Docs & Housekeeping

38. README "Getting started": install, `npm run dev`, `npm run db:reset`, `npm test`, `npm run build`, `PORT`, `DATABASE_PATH`, and a note that the MVP has **no authentication**
39. `CHANGELOG.md` updated via the changelog skill; roadmap Phases 2–5 marked ✅

## Group 10 — Follow-ups (not in the MVP)

- Split `src/db/queries.ts` by entity and move `validateBooking` out of it
- Shared test helper (`tests/helpers.ts`) and direct per-function query tests
- Status transitions for appointments (complete/cancel) and automatic handling of past `scheduled` appointments (decided: not in MVP)
- CSRF protection (Origin/Sec-Fetch-Site check) and restricting `/appointments/:id` once auth is added
- Replace N+1 therapy lookups on `/ailments` with one query
- Pin `typescript` exactly; consider matching `@types/better-sqlite3` to `better-sqlite3`
- Prettier (named in tech-stack, not yet installed)
