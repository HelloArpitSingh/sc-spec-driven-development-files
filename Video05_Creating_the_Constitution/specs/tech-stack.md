# Tech Stack

A popular, reliable, TypeScript-based stack.

## Language and framework

- **TypeScript** (strict mode) everywhere
- **Next.js** (App Router) with **React**, for UI and server-side routes in one app

## Styling and UI

- **Tailwind CSS** for styling
- Accessible component primitives (e.g. Radix UI / shadcn/ui)
- Targets modern evergreen browsers only

## Data

- **PostgreSQL** in production
- **Prisma** as ORM and migration tool
- SQLite acceptable for quick local development if Postgres is inconvenient

## Validation and API

- **Zod** for input validation, shared between client and server
- Next.js Route Handlers / Server Actions for the API layer

## Testing and quality

- **Vitest** for unit tests
- **Playwright** for end-to-end tests
- **ESLint** and **Prettier**
- `tsc --noEmit` must pass

## Tooling

- **npm** as package manager
- GitHub Actions for CI (lint, typecheck, test)

## Decisions to revisit later

- Authentication approach for staff (e.g. Auth.js)
- Hosting target (e.g. Vercel + managed Postgres)
