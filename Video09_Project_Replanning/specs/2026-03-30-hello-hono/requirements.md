# Phase 1 Requirements — Hello Hono

## Scope

Install and configure Hono with a `tsx` dev server. Expose a single `/` route that renders a minimal HTML home page via Hono JSX. Confirm TypeScript types work end-to-end.

## Out of Scope

- No shared layout or navigation (Phase 2)
- No CI test runner (tests run locally via `npm test`)
- No database or additional routes
- No CI/CD pipeline

## Decisions

### Pin Hono version
Record the exact Hono version in `package.json` with no range prefix (e.g., `"hono": "4.x.y"`). Future phases must not silently upgrade without deliberate review.

### Enforce strict TypeScript
`tsconfig.json` must include `"strict": true`. This is non-negotiable from the first commit so the codebase never accumulates loose types.

### Validate with Vitest
Vitest is the project's validation tool (see `specs/tech-stack.md`). The Hono app is defined and exported from `src/app.tsx` (no server side effects) so tests can call `app.request()` directly; `src/index.tsx` only binds the app to a port.

### Responsive from the start
The layout is responsive by default (see `specs/tech-stack.md`): `Layout` includes the viewport meta tag, and `static/style.css` is mobile-first, using CSS custom properties, relative units, and fluid `clamp()` spacing and type. The page must not scroll horizontally at any width.

## Context

This phase exists to prove the baseline works: Node runs TypeScript, Hono serves a response, and the dev loop is functional. Nothing more.

The home page should render an `<h1>` containing "AgentClinic" and a short tagline that reflects the mission. The route returns HTML, not a plain string — Hono JSX handles the rendering.

This is the first visible page a developer sees when they clone and run the project.

## Stakeholder Notes

- **Mary** needs TypeScript end-to-end (satisfied by `strict: true` + successful `tsc --noEmit`)
- **Steve** has no requirements yet; this phase is plumbing only
