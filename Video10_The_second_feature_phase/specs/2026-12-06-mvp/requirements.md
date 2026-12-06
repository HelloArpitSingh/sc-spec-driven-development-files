# MVP Requirements — Roadmap Phases 2–5

## Scope

Deliver Roadmap Phases 2–5 as one MVP on the `mvp` branch:

- **Agents & Ailments** — SQLite + migrations, seeded agents and ailments, `/agents`, `/agents/:id`, `/ailments`, agent↔ailment links
- **Therapies Catalog** — seeded therapies, `/therapies`, ailment→therapy recommendations
- **Appointment Booking** — booking form on the agent page, validation, confirmation page
- **Staff Dashboard** — `/dashboard` summary counts and simple management tables

The shared layout, base CSS and "all routes render in layout" items from Phase 2 already exist from earlier videos and are reused, not rebuilt.

## Out of Scope

- Phase 6 (polish/accessibility audit) and Phase 7 (404/500 pages, input sanitization audit, logging middleware) — though every new page must still follow the mobile-first baseline
- Authentication or access control (dashboard is open in the MVP)
- Therapist profile pages, email notifications, reporting
- Editing/deleting records beyond what the dashboard tables show (read-only views plus booking)
- ORM, client-side JavaScript, Docker, CI pipeline

## Decisions

### Plain SQL migrations runner
Numbered `.sql` files in `src/db/migrations/`, applied in order at startup by a small runner using `better-sqlite3`, recorded in a `migrations` table. No ORM, per `specs/tech-stack.md`. Pin `better-sqlite3` to an exact version.

### Therapists as a minimal seeded table
Appointments need a therapist, so add a `therapists` table (id, name, specialty) with seed data. No therapist pages or management UI — full profiles remain a later phase.

### No auth in the MVP
`/dashboard` and all management views are publicly reachable. Auth is listed under "later phases" in the roadmap; note this clearly in the changelog and README.

### Server-side rendering only
Pages are Hono JSX components inside `<Layout>`. The booking form is a plain HTML `POST` with server-side validation and redirect to a confirmation page; no client JS.

### Carry-over baselines
Exact-pinned dependencies, `"strict": true` TypeScript, mobile-first CSS with custom properties and the viewport meta tag on every page.

## Context

AgentClinic's mission is a wellness platform connecting distressed agents with therapists, matching ailments to therapies, and giving staff a clean dashboard — "Mary really wants a nice dashboard." Phase 1 (Hello Hono) is merged; Video09 added Vitest tests, responsive CSS and the changelog. The MVP is the first slice where the full loop works: agent → ailment → therapy → appointment → dashboard.

Existing structure to follow: `src/app.tsx` (routes), `src/components/` (Layout, Header, Main, Footer), `src/pages/`, `static/style.css`, `tests/`.

## Stakeholder Notes

- **Mary** — the dashboard must show real data (counts and tables from the database)
- **Steve** — responsive on modern browsers; all new pages mobile-first
- **Course students / demo audiences** — whimsical but realistic seed data; the repo should be easy to reset (`db:reset`) and run
