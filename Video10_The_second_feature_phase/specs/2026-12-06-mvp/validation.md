# MVP Validation

## Definition of Done

All of the following must be true before the `mvp` branch is merged.

### 1. TypeScript compiles cleanly

```
npm run typecheck
```

Must exit with code 0 and no errors.

### 2. Tests pass

```
npm test
```

Must exit with code 0. The suite must include new tests covering:

- Migrations apply cleanly to an empty in-memory database and seed data loads
- Query modules for agents, ailments, therapies, therapists and appointments
- Every route returns the expected status and key content: `/agents`, `/agents/:id` (200 and unknown id → 404), `/ailments`, `/therapies`, `/appointments/:id`, `/dashboard`
- Booking: valid submission redirects to the confirmation page; missing fields, past datetime and unknown agent/therapist are rejected with errors and no row created
- Dashboard counts reflect a newly created appointment

### 3. Dependencies and config baselines hold

- `better-sqlite3` is pinned without `^` or `~`
- `tsconfig.json` still has `"strict": true`
- New pages render inside `<Layout>` (viewport meta tag present)

### 4. Housekeeping

- `data/` (SQLite file) is git-ignored
- `CHANGELOG.md` updated and `specs/roadmap.md` marks Phases 2–5 ✅

## Not Required

- Manual browser, responsive or accessibility checks (Phase 6)
- Fresh-database curl smoke test and a manual booking walkthrough (covered by automated tests instead)
- Authentication, error pages, logging middleware (Phase 7)
- CI pipeline
