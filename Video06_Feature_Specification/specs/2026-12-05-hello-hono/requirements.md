# Requirements — Phase 1: Hello Hono

## Goal
Stand up the smallest working AgentClinic server so every later phase builds on a verified foundation (see `specs/roadmap.md`, Phase 1).

## Scope (in)
- Install and configure Hono with the `tsx` dev server.
- A single `GET /` route serving a minimal AgentClinic home page: a static HTML page whose `<h1>` is `AgentClinic is open for business`, with a short tagline and a few lines of inline styling.
- Confirm TypeScript types work end-to-end.

## Out of scope (deferred)
- Shared layout, JSX components, nav/header/footer, and CSS files or design system (Phase 2). The home page is a single inline HTML string and gets replaced by the Phase 2 layout.
- Database and any other routes (Phase 3+).
- Vitest, Prettier, and a production build/start flow. Decision: strictly roadmap only; add these in later phases.

## Decisions
| Topic | Decision |
|---|---|
| Response | `text/html` home page via `c.html(...)`; `<h1>` text is exactly `AgentClinic is open for business` |
| Home page scope | Plain template string, inline `<style>` for typography only, no new dependencies |
| Port | `3000`, overridable via `PORT` env var |
| Node adapter | `@hono/node-server` (Hono's Node runtime adapter) |
| Dev command | `npm run dev` → `tsx watch src/index.ts` |
| Branch | `phase-1-hello-hono` |

## Context
- Tech stack: TypeScript, Node.js, Hono, `tsx` for dev (`specs/tech-stack.md`). No React/ORM/Docker.
- Mission: a fun, small, demo-friendly app; Phase 1 should be quick and unambiguous (`specs/mission.md`).
- Current state: `src/index.ts` is a `console.log` stub; `package.json` has only `typescript` and a `build` script.
