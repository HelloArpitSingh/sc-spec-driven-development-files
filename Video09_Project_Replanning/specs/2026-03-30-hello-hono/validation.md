# Phase 1 Validation — Hello Hono

## Definition of Done

All of the following must be true before this branch is merged.

### 1. TypeScript compiles cleanly

```
npm run typecheck
```

Must exit with code 0 and produce no errors or warnings.

### 2. Server starts

```
npm run dev
```

Must start without errors. The terminal should show the server is listening (port 3000 or logged port).

### 3. Route returns an HTML home page

```
curl -s http://localhost:3000
```

HTTP status must be `200 OK`. Response body must be HTML and must contain:

- An `<h1>` element with the text `AgentClinic`
- A tagline (any short descriptive text; exact wording is implementation choice)

### 4. Hono version is pinned

`package.json` must list `hono` without a `^` or `~` range prefix.

### 5. Strict TypeScript is on

`tsconfig.json` must contain `"strict": true`.

### 6. Vitest tests pass

```
npm test
```

Must exit with code 0. Tests in `src/app.test.tsx` cover `GET /` (status 200, HTML content type, `<h1>AgentClinic</h1>`, tagline, stylesheet link) and `GET /static/style.css` (status 200, `text/css`).

### 7. Layout is responsive

- The rendered `<head>` contains `<meta name="viewport" content="width=device-width, initial-scale=1.0">` (covered by a Vitest test)
- `static/style.css` defines theme values as CSS custom properties and sets no fixed-pixel `width` on layout elements (covered by a Vitest test)
- Manual check in a browser at mobile (~375px), tablet (~768px), and desktop (~1280px) widths: no horizontal scrolling, text remains readable, content is centered and capped at the max content width on wide screens

## Not Required

- No CI pipeline required
- No automated visual/screenshot testing; the responsive browser check above is manual
