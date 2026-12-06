# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Getting started

```
npm install
npm run dev        # http://localhost:3000 (set PORT to change)
npm test           # Vitest
npm run typecheck
npm run build      # tsc + copies SQL migrations to dist/; run with: node dist/index.js
npm run db:reset   # delete and re-seed the SQLite database (stop the dev server first)
```

- The SQLite database lives at `data/agentclinic.db` (override with `DATABASE_PATH`). Migrations in `src/db/migrations/` run and seed data loads automatically at startup.
- **There is no authentication yet.** The staff dashboard at `/dashboard` is open to anyone who can reach the server. Do not expose it publicly.
- Feature specs live in `specs/`; the MVP spec is in `specs/2026-12-06-mvp/`.
