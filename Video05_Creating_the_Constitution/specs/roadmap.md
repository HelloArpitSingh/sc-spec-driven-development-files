# Roadmap

High-level implementation order, in very small vertical slices. Each phase should be shippable and leave the app working.

## Phase 1: Foundation
- Scaffold Next.js + TypeScript + Tailwind project
- Add ESLint, Prettier, Vitest, Playwright; confirm `npm test` runs
- Set up CI (lint, typecheck, test)
- Landing page with clinic branding and a placeholder nav

## Phase 2: Database
- Add Prisma and Postgres connection (local setup documented)
- Define `Agent` model, first migration, and seed data

## Phase 3: Agents
- List agents page
- Agent detail page
- Create agent form (with Zod validation)

## Phase 4: Ailments
- Add `Ailment` model and seed data
- Ailments list page
- Link ailments to an agent; show them on the agent detail page

## Phase 5: Therapies
- Add `Therapy` model and seed data
- Therapies list and detail pages
- Link therapies to the ailments they treat

## Phase 6: Appointments
- Add `Appointment` model
- Book an appointment (agent + therapy + time slot)
- List and cancel appointments for an agent

## Phase 7: Dashboard
- Dashboard shell and layout
- Summary cards (agents, open ailments, upcoming appointments)
- Upcoming appointments table with quick links

## Phase 8: Staff access
- Choose and add authentication for staff
- Protect dashboard and management routes

## Phase 9: Polish
- Responsive layout pass and accessibility audit
- Playful copy, illustrations and empty states
- Error and loading states
- Cross-browser check on modern browsers

## Phase 10: Launch
- Production deployment and environment config
- Smoke test end to end with Playwright
