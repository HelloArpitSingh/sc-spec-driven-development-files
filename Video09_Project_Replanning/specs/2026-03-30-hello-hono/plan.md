# Phase 1 Plan — Hello Hono

## Group 1 — Package Setup

1. Install `hono` (pin exact version, no `^` prefix)
2. Install `tsx` as a dev dependency
3. Verify `tsconfig.json` has `"strict": true` and a sensible `target`/`module` for Node

## Group 2 — Application Entry Point

4. Replace `src/index.ts` placeholder with a minimal Hono app
5. Add a single `GET /` route returning `"AgentClinic is open for business"`
6. Call `serve()` to bind the app to a port (default 3000)

## Group 3 — Dev Script

7. Add `"dev": "tsx src/index.ts"` (or `tsx watch`) to `package.json` scripts
8. Add `"typecheck": "tsc --noEmit"` to `package.json` scripts

## Group 4 — Home Page

9. Create a Hono JSX component for the home page (`src/pages/Home.tsx`)
10. Page renders an `<h1>` with "AgentClinic" and a short tagline
11. Update the `GET /` route to return the rendered JSX instead of a plain string

## Group 5 — Layout Component

12. Create `src/components/Layout.tsx` with a top-level shell (`<html>`, `<head>`, `<body>`); it imports `<Header>`, `<Main>`, and `<Footer>` from their own files
13. Create `src/components/Header.tsx`, `src/components/Main.tsx`, and `src/components/Footer.tsx` as separate files, one component each
14. `<head>` links to `/static/style.css`
15. Create `static/style.css` with minimal base styles
16. Serve the `static/` directory via `@hono/node-server/serve-static` in `src/index.tsx`
17. Update `src/pages/Home.tsx` to use `<Layout>`; `<Layout>` already wraps its children in `<Main>`, so pages must not add their own `<Main>` (a page has exactly one `<main>`)

## Group 5b — Responsive Styles

- `<head>` includes `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`
- `static/style.css` defines theme values (colors, fluid spacing, content max width) as CSS custom properties on `:root`
- Styles are mobile-first: relative units and `clamp()` for spacing and heading size; media/container queries only where a larger layout needs them
- Media (`img`, `svg`, `video`) is capped at `max-width: 100%`
- Header, main, and footer use fluid inline padding and `<main>` is capped at a max content width

## Group 6 — Tests

18. Install `vitest` as a dev dependency
19. Add `"test": "vitest run"` and `"test:watch": "vitest"` to `package.json` scripts
20. Move the Hono app into `src/app.tsx` (exported `app`); `src/index.tsx` imports it and calls `serve()`
21. Add `src/app.test.tsx` covering `GET /` (200, HTML, `<h1>AgentClinic</h1>`, tagline, stylesheet link) and `GET /static/style.css` (200, `text/css`)
22. Add tests for responsiveness: `Layout` renders the viewport meta tag, and `static/style.css` uses custom properties and no fixed-pixel widths on layout elements

## Group 7 — Verify

23. Run `npm run typecheck` — must exit 0 with no errors
24. Run `npm test` — all tests must pass
25. Run `npm run dev` and confirm `curl localhost:3000` returns HTML containing the heading
26. Confirm `curl localhost:3000/static/style.css` returns the CSS file
27. Open the page in a browser at mobile (~375px), tablet (~768px), and desktop (~1280px) widths; confirm no horizontal scrolling and readable text at each
