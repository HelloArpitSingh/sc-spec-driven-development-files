# Validation — Phase 1: Hello Hono

The phase is successful and ready to merge when the checks below pass.

## Merge criteria
- [ ] `npm run dev` starts the server without errors and logs the listening URL.
- [ ] `curl -i http://localhost:3000/` returns `200` with `Content-Type: text/html` and a body containing `<h1>AgentClinic is open for business</h1>`.
- [ ] Opening `http://localhost:3000/` in a browser shows the home page: heading, tagline, and readable styling, with tab title `AgentClinic`.
- [ ] The page is a single inline HTML string: no JSX, layout component, CSS file, or new dependency.
- [ ] Editing `src/index.ts` while `dev` runs restarts the server (watch mode works).

## Types (roadmap: "confirm TypeScript types work end-to-end")
- [ ] `npx tsc --noEmit` exits cleanly with strict mode on; no `any` or casts in the route code.

## Hygiene
- [ ] Only roadmap-scoped changes: `package.json`, lockfile, `src/index.ts` (and `tsconfig.json` if needed).
- [ ] Work is on `phase-1-hello-hono`, not `main`.

## Not required for merge
Automated tests, formatting config, and production build/start (deferred by decision).
