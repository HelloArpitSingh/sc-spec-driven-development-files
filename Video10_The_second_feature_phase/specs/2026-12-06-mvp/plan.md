# MVP Plan — Roadmap Phases 2–5

## Group 1 — Database Foundation

1. Install `better-sqlite3` (pin exact version, no `^`) and `@types/better-sqlite3`
2. Create `src/db/index.ts` that opens the SQLite file (path from env, default `data/agentclinic.db`) and enables foreign keys
3. Create `src/db/migrate.ts`: applies numbered `.sql` files from `src/db/migrations/` in order, tracked in a `migrations` table
4. Run migrations on app startup; add `"db:reset"` script (delete DB, migrate, seed)
5. Add `data/` to `.gitignore`

## Group 2 — Agents & Ailments (Phase 2)

6. Migration `001`: `agents`, `ailments`, `agent_ailments` (join) tables
7. Seed data: a handful of fictional agents (name, model type, status) and ailments (e.g. "context-window claustrophobia", "prompt fatigue"), linked many-to-many
8. Query module `src/db/agents.ts` and `src/db/ailments.ts` with typed row interfaces
9. `GET /agents` — list all agents inside the shared layout
10. `GET /agents/:id` — profile: name, model type, status, presenting complaints; 404 for unknown id
11. `GET /ailments` — list page
12. Add Agents / Ailments links to `<Header>` nav

## Group 3 — Therapies Catalog (Phase 3)

13. Migration `002`: `therapies` and `ailment_therapies` (join) tables
14. Seed therapies and map each ailment to one or more recommended therapies
15. `GET /therapies` — list page
16. Show recommended therapies on `/ailments` (and on the agent profile per complaint)

## Group 4 — Appointment Booking (Phase 4)

17. Migration `003`: `therapists` (minimal: id, name, specialty) and `appointments` (agent, therapist, datetime, status)
18. Seed a few therapists
19. Booking form on `/agents/:id` (therapist select, datetime input) posting to `POST /agents/:id/appointments`
20. Server-side validation: agent and therapist exist, datetime valid and in the future; re-render form with errors on failure
21. On success, redirect (PRG) to `GET /appointments/:id` confirmation page

## Group 5 — Staff Dashboard (Phase 5)

22. `GET /dashboard` with summary counts: agents, open appointments, ailments in flight
23. Table views for staff: agents, appointments (with status), ailments — linked from the dashboard
24. Add Dashboard link to `<Header>` nav (no auth in MVP)

## Group 6 — Tests

25. Test helper that builds an in-memory SQLite DB with migrations + seed applied
26. Vitest tests for migrations/seed, each query module, and every route (status + key content)
27. Tests for booking validation (valid, missing fields, past date, unknown ids) and PRG redirect
28. Test dashboard counts reflect a newly booked appointment

## Group 7 — Verify

29. Run `npm run typecheck` — exit 0
30. Run `npm test` — exit 0
31. Update `CHANGELOG.md` via the changelog skill and mark Phases 2–5 ✅ in `specs/roadmap.md`
