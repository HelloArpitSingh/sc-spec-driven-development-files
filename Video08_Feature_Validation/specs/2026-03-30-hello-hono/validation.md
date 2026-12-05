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

### 6. Layout components are in separate files

These files must exist, each exporting exactly one component:

- `src/components/Layout.tsx`
- `src/components/Header.tsx`
- `src/components/Main.tsx`
- `src/components/Footer.tsx`

`Layout.tsx` must import `Header`, `Main` and `Footer` from their own files rather than defining them inline. The home page response must contain exactly one each of `<header>`, `<main>` and `<footer>`.

### 7. Stylesheet is linked and served

The `<head>` must contain `<link rel="stylesheet" href="/static/style.css">`, and `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/static/style.css` must return `200`.

## Not Required

- No automated tests needed for this phase
- No CI pipeline required
- Browser rendering not checked (curl is sufficient)
