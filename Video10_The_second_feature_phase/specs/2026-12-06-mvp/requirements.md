# MVP Requirements — Roadmap Phases 2–5

## Scope

Deliver Roadmap Phases 2–5 as one MVP on the `mvp` branch:

- **Agents & Ailments** — SQLite + migrations, seeded agents and ailments, `/agents`, `/agents/:id`, `/ailments`, agent↔ailment links
- **Therapies Catalog** — seeded therapies, `/therapies`, ailment→therapy recommendations
- **Appointment Booking** — booking form on the agent page, validation, confirmation page
- **Staff Dashboard** — `/dashboard` summary counts and read-only tables

The shared layout, base CSS and "all routes render in layout" items from Phase 2 already exist from earlier videos and are reused, not rebuilt.

## Out of Scope

- Phase 6 (full polish/accessibility audit) and Phase 7 (input-sanitization audit, 500 page, logging middleware). The MVP still ships a baseline of each: see "UX and accessibility baseline" and the 404 page
- Authentication or access control (dashboard is open)
- CSRF protection (revisit together with auth)
- Therapist profile pages, email notifications, reporting
- Editing or deleting records: dashboard tables are read-only; the only write path is booking
- Appointment status transitions (complete/cancel) and any automatic expiry of past appointments
- ORM, client-side JavaScript, Docker, CI pipeline

## Decisions

### Plain SQL migrations runner
Numbered `.sql` files in `src/db/migrations/`, applied in filename order at startup, each in its own transaction and recorded in a `migrations` table. No ORM, per `specs/tech-stack.md`. Pin `better-sqlite3` to an exact version. The database is opened when the server boots so a failing migration stops startup.

### Seeding
Seed data is applied only when **all** base tables (agents, ailments, therapies, therapists) are empty, so a partially emptied database never causes a startup crash. `npm run db:reset` deletes and recreates the file; it refuses to run with `NODE_ENV=production`.

### Therapists as a minimal seeded table
Appointments need a therapist, so add a `therapists` table (id, name, specialty). No therapist pages or management UI. Specialty is descriptive only: it is not linked to ailments or therapies, and the booking form does not filter or suggest therapists by it.

### No auth in the MVP
`/dashboard` and all views are publicly reachable. State this in the README. Auth is a "later phase".

### Server-side rendering only
Pages are Hono JSX components inside `<Layout>`. The booking form is a plain HTML `POST` with server-side validation, Post/Redirect/Get on success, and no client JS.

### Domain definitions
- **Agent status**: free text, not constrained (seed uses Stable, In treatment, Needs attention, Recovering)
- **Appointment status**: `scheduled`, `completed` or `cancelled` (enforced by a CHECK constraint). New bookings are `scheduled`
- **Open appointment** (dashboard): an appointment with status `scheduled`. Because nothing transitions status in the MVP, past `scheduled` appointments still count as open
- **Ailments in flight** (dashboard): the number of distinct ailments linked to at least one agent

### Booking rules
- `scheduled_at` comes from `<input type="datetime-local">` and must match `YYYY-MM-DDTHH:MM` exactly, be a real calendar date (no Feb 31) and be in the future. It is a wall-clock time interpreted in the **server's** time zone and stored as that same string
- A therapist cannot have two `scheduled` appointments at the same time (partial unique index); a clash returns HTTP 409 with a message on the date field. Cancelled appointments free the slot
- An agent may have several appointments, including at the same time as another therapist's; no rule prevents it
- Error responses: 400 for invalid input, 409 for a slot conflict, 404 for an unknown agent; the form is re-rendered with the user's values and the page scrolls to the form (`#book`)

### UX and accessibility baseline (applies to every new page)
Mobile-first CSS with the viewport meta tag; unique `<title>` per page; one `<main>` per page; nav marks the current page with `aria-current`; data tables are captioned with scoped headers and a keyboard-focusable scroll region; form errors are programmatically linked to fields and not conveyed by colour alone; interactive controls are at least 44px tall; unknown URLs render a styled 404 inside the layout. The full Phase 6 audit remains separate.

### Build and runtime
The project is ESM (`"type": "module"`, `.js` extensions on relative imports) so `tsc` output runs under plain Node. `npm run build` also copies the SQL migrations into `dist/`. Static files are served relative to the working directory, so run from the project root. `PORT` overrides port 3000; `DATABASE_PATH` overrides the database file.

### Carry-over baselines
Exact-pinned dependencies, `"strict": true` TypeScript, mobile-first CSS with custom properties.

## Resolved Questions

Decided for the MVP; revisit as noted:

1. **Therapist matching** — manual. Any therapist can be chosen; specialty is descriptive only. Revisit if a specialty-to-ailment link is added to the schema
2. **Past `scheduled` appointments / staff status changes** — left as is. The dashboard stays read-only and past `scheduled` rows still count as open. Revisit with Phase 6 or when auth exists
3. **Time zones** — server-local wall-clock time, stored as the submitted string. Fine for a single-location demo; revisit if the app is deployed across zones
4. **Overlapping appointments for one agent** — allowed. Only the therapist's slot is protected
5. **Confirmation page visibility** — `/appointments/:id` is open to anyone with the URL. Ids are sequential and guessable; restrict access when auth is added
6. **Agent status** — stays free text with no constraint
7. **Module settings** — keep `moduleResolution: Bundler` with `.js` import extensions and `"type": "module"`; no move to `NodeNext`

## Context

AgentClinic's mission is a wellness platform connecting distressed agents with therapists, matching ailments to therapies, and giving staff a clean dashboard — "Mary really wants a nice dashboard." Phase 1 (Hello Hono) is merged; Video09 added Vitest tests, responsive CSS and the changelog. The MVP is the first slice where the full loop works: agent → ailment → therapy → appointment → dashboard.

Existing structure: `src/app.tsx` (routes, `createApp(getDb)` so tests inject an in-memory DB), `src/components/`, `src/pages/`, `src/db/`, `static/style.css`, `tests/`.

## Stakeholder Notes

- **Mary** — the dashboard shows real data (counts and tables from the database); TypeScript strict end to end
- **Steve** — responsive on modern browsers; all new pages mobile-first
- **Course students / demo audiences** — whimsical but realistic seed data; `db:reset` makes the repo easy to reset and run
