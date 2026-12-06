# MVP Validation

## Definition of Done

All of the following must be true before the `mvp` branch is merged.

### 1. TypeScript compiles cleanly

```
npm run typecheck
```

Exit code 0, no errors.

### 2. Tests pass

```
npm test
```

Exit code 0. The suite must cover:

- Migrations apply to an empty in-memory database (count compared with the `.sql` files on disk), are idempotent, and seed data loads
- The seed guard: no reseed and no crash when only some tables are populated
- Queries for agents, ailments, therapies, therapists, appointments and dashboard counts
- Every route returns the expected status and key content: `/`, `/agents`, `/agents/:id`, `/ailments` (including recommended therapies), `/therapies`, `/appointments/:id`, `/dashboard` (counts and the agents, ailments and appointments tables)
- Unknown or invalid ids and unknown URLs return 404 with the styled not-found page
- Booking: a valid submission redirects (303) to the confirmation page; missing fields, past datetimes, unknown therapist and impossible or non-canonical dates (e.g. `2099-02-31T10:00`, seconds, `Z`) return 400 and create no row
- Slot conflict: a second booking of the same therapist and time returns 409 and creates no row; the slot is reusable after cancellation
- User-supplied form values are HTML-escaped on re-render
- UX baseline: unique titles, one `aria-current` link in the nav, one `<main>`, linked error messages, captioned tables with scoped headers, `<time>` with the machine value, empty states

### 3. Production build runs

```
npm run build
node dist/index.js        # from the project root; PORT=3100 if 3000 is busy
```

The build must succeed, `dist/db/migrations/` must contain every migration, and the compiled server must return 200 for `/`, `/agents/1`, `/dashboard` and `/static/style.css`.

### 4. Smoke check against a real database file

```
npm run db:reset
npm run dev
```

The server starts, seeds a fresh `data/agentclinic.db`, and posting a booking to an agent redirects to a confirmation page that then appears on `/dashboard`. (`db:reset` may fail on Windows while the dev server holds the file: stop it first.)

### 5. Baselines hold

- `better-sqlite3` is pinned without `^` or `~`
- `tsconfig.json` still has `"strict": true`
- `package.json` has `"type": "module"`
- New pages render inside `<Layout>` (viewport meta tag present)
- CSS stays mobile-first (base styles plus `min-width` queries only)

### 6. Housekeeping

- `data/` is git-ignored
- README documents install, run, test, build, `db:reset`, `PORT`, `DATABASE_PATH` and the no-auth decision
- `CHANGELOG.md` updated (changelog skill) and `specs/roadmap.md` marks Phases 2–5 ✅

## Manual Spot-Check (recommended, not blocking)

Open `/agents/1` and `/dashboard` at about 375px and at desktop width. Confirm the nav fits or wraps cleanly, tables scroll rather than overflow, and focus outlines are visible when tabbing.

## Not Required

- Full Phase 6 accessibility audit (screen-reader testing, contrast tooling)
- Authentication, CSRF protection, 500 page, logging middleware (Phase 7 and later)
- CI pipeline
