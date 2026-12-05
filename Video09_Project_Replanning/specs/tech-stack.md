# Tech Stack

AgentClinic is a server-side TypeScript application. All rendering happens on the server; the browser receives plain HTML that works well and looks good.

## Core

| Layer | Choice | Rationale |
|---|---|---|
| Language | TypeScript | Type safety end-to-end; satisfies Mary's requirement |
| Runtime | Node.js | Stable, well-supported, vast ecosystem |
| Server framework | **Hono** | Lightweight, TypeScript-first, fast, excellent DX; routes and middleware feel natural |
| Templating | Hono JSX (server-side) | JSX without React overhead; components are just functions |
| CSS | Plain CSS + CSS custom properties | No build step required; Steve gets a modern, attractive result |
| Responsiveness | Mobile-first CSS (fluid `clamp()` sizing, relative units, media/container queries where needed) | One stylesheet adapts from phones to desktops; no CSS framework required |

## Recommended: Hono

[Hono](https://hono.dev) is chosen over Express/Fastify because:

- First-class TypeScript with zero config
- Built-in JSX renderer for server-side HTML
- Middleware model is simple and composable
- Runs on Node, Deno, Bun, and edge runtimes without changes

## Responsive Design

The web UI is responsive by default:

- Every page's `<head>` includes `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` (provided by `Layout`)
- CSS is written mobile-first: base styles target small screens; `min-width` media queries add layout for larger ones
- Use relative units (`rem`, `%`, `ch`) and fluid values (`clamp()`) instead of fixed pixel widths; no horizontal scrolling at any width
- Theme values (colors, spacing, content width) live in CSS custom properties in `static/style.css`
- Tables and wide content must reflow or scroll within their own container on small screens
- Server-rendered markup stays semantic so layout adapts without JavaScript

## Data

- **SQLite** (via `better-sqlite3`) for local development and early production — simple, embedded, no infrastructure
- Migrations via plain SQL files; no ORM to start

## Testing

- **Vitest** — fast, TypeScript-native, compatible with the rest of the stack
- Vitest tests are the validation mechanism: a feature is considered done when its tests pass, alongside `npm run typecheck`
- Run with `npm test` (single run, suitable for CI and validation) or `npm run test:watch` (during development)
- Test files live next to the code they cover, named `*.test.ts` / `*.test.tsx`
- Responsive requirements that are checkable in markup/CSS (viewport meta tag, no fixed-width layouts) are covered by tests; visual checks at mobile, tablet, and desktop widths are done manually
- Route and component tests use Hono's built-in `app.request()` to exercise handlers without starting a server

## Tooling

- `tsx` for development (run TypeScript directly, no build step needed)
- `tsc` for production builds
- `prettier` for formatting

## What We Are Not Using

- No React, Vue, or Svelte — server-side rendering keeps the stack simple
- No ORM — SQL is sufficient at this scale
- No Docker — not yet; that's a later phase concern
