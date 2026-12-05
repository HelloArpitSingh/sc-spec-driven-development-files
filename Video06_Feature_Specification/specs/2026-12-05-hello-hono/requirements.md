# Requirements — Phase 1: Hello Hono

## Goal
Stand up the smallest working AgentClinic server so every later phase builds on a verified foundation (see `specs/roadmap.md`, Phase 1).

## Scope (in)
- Install and configure Hono with the `tsx` dev server.
- A single `GET /` route returning `AgentClinic is open for business`.
- Confirm TypeScript types work end-to-end.

## Out of scope (deferred)
- Layout, JSX, and CSS (Phase 2).
- Database and any other routes (Phase 3+).
- Vitest, Prettier, and a production build/start flow. Decision: strictly roadmap only; add these in later phases.

## Decisions
| Topic | Decision |
|---|---|
| Response | `text/plain`, exact body `AgentClinic is open for business` |
| Port | `3000`, overridable via `PORT` env var |
| Node adapter | `@hono/node-server` (Hono's Node runtime adapter) |
| Dev command | `npm run dev` → `tsx watch src/index.ts` |
| Branch | `phase-1-hello-hono` |

## Context
- Tech stack: TypeScript, Node.js, Hono, `tsx` for dev (`specs/tech-stack.md`). No React/ORM/Docker.
- Mission: a fun, small, demo-friendly app; Phase 1 should be quick and unambiguous (`specs/mission.md`).
- Current state: `src/index.ts` is a `console.log` stub; `package.json` has only `typescript` and a `build` script.
