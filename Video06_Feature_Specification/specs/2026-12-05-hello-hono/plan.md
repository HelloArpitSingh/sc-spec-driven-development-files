# Plan — Phase 1: Hello Hono

Implementation is split into numbered task groups. Complete them in order; each ends in a working state.

## 1. Setup
1. Install runtime dep: `hono` and `@hono/node-server`.
2. Install dev dep: `tsx` (TypeScript and `@types/node` as needed for strict types).
3. Add a `dev` script to `package.json`: `tsx watch src/index.ts`.
4. Confirm `tsconfig.json` is strict and supports Node + ESM so Hono imports resolve.

## 2. Route
1. Replace the `src/index.ts` stub with a Hono app.
2. Add `GET /` returning the text `AgentClinic is open for business` (`text/plain`, HTTP 200).
3. Serve the app with `@hono/node-server` on `process.env.PORT` or `3000`, logging the listening URL.

## 3. Types
1. Confirm the Hono app, context (`c`), and handler return types are inferred without `any` or casts.
2. Run `npx tsc --noEmit` and fix any errors.

## 4. Verify
1. Run `npm run dev` and request `/` (browser or `curl -i http://localhost:3000/`).
2. Check the response against `validation.md`.
3. Commit on branch `phase-1-hello-hono`.
