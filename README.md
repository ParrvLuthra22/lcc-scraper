# LCC Off-Campus Opportunity Tracker

Functional local prototype for LCC students and administrators. It uses realistic seeded records and browser local storage; no third-party services or credentials are required.

## Run locally

Requirements: Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the Vite URL shown in the terminal. Use **View as** in the top bar to switch between the student and LCC Admin workspaces. Switch between three seeded student profiles from **My profile** to compare personalized feeds.

The prototype stores profile edits, saves, application statuses, source states, opportunities, and source records in this browser's local storage. To reset seeded state, clear site storage for the dev origin.

## Implemented flows

- Three student profiles, profile editing, deterministic two-stage match scoring, eligibility labels and explanations.
- Opportunity browsing, search, job type and eligibility filters, relevance/newest/deadline sorting, details, original employer links, saves and recently/closing catalogue affordances.
- Private-to-the-demo-account application tracker with status changes and notes.
- Admin overview, review queue, manual draft creation, approval/rejection/draft actions, opportunity publication toggle/archive, source registry and deterministic demo ingestion.
- URL canonicalization, exact source identity checks, normalized opportunity fingerprints, duplicate candidate warnings and preservation of individual source observations.
- Supabase-ready schema and RLS policies in `supabase/migrations/`.

## Prototype boundary

Local storage is a demo persistence mechanism, not an authorization boundary. The role switcher is not authentication. Never use this client-only implementation for real student application data. In a connected deployment, authenticate through Supabase Auth, authorize admin actions on the server, and enforce student ownership with the supplied RLS policies. All provider ingestion is simulated; Google Jobs is a placeholder and no unrestricted scraping occurs.

## Supabase configuration

Copy `.env.example` to `.env.local` when wiring the backend. The current UI intentionally does not require or read Supabase credentials. Replace the mock repository in `src/lib/data.ts` with a typed Supabase data-access adapter before enabling a backend; keep role checks and ownership constraints in database policies and trusted server functions.

## Project context and agent guidance

- [AGENTS.md](AGENTS.md) contains repository-specific product, engineering, and review guidance.
- [context/](context/) documents the product, architecture, prototype boundaries, and local development commands.
- [Master data collection specification](context/MASTER_DATA_COLLECTION_SPEC.md) records the target dataset and field definitions.
- [Proposed ingestion architecture](context/INGESTION_ARCHITECTURE.md) describes how source adapters feed a shared database and admin review queue.
- [skills/](skills/) bundles the UI design and review references used for this project. The `impeccable` folder includes its helper scripts and reference material.
