# Changelog

## 2026-12-06
- Add MVP specs (plan, requirements, validation) covering roadmap Phases 2-5
- Add SQLite database (better-sqlite3) with plain SQL migrations runner, seed data and `db:reset` script
- Add agents, ailments and therapies pages with agent-ailment and ailment-therapy links
- Add appointment booking form with server-side validation and confirmation page
- Add staff dashboard with summary counts and agent, ailment and appointment tables (no auth yet)
- Add site navigation, table/card/form styles and visible focus styles
- Add Vitest tests for migrations, queries, routes, booking and dashboard
- Fix production build (copy migrations, ESM with .js import extensions), run migrations at startup, strict booking date validation, unique therapist time slot, safer seeding and db:reset, linked form errors, single main landmark

## 2026-03-31
- Revise roadmap phases for clarity and scope adjustments
- Implement mobile-first CSS with custom properties and responsive media queries
- Add tests for layout and components, configure Vitest
- Implement Phase 1: Hello Hono with layout components

## 2026-03-30
- Add foundational project documentation and tech stack definition
- Add foundational project documentation and tech stack definition
- Initial project scaffold
