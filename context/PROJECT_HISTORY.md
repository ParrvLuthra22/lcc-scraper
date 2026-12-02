# Project history and current state

Last updated: 2026-12-01

## Current product

LCC Off-Campus Opportunity Tracker is a local-only React/Vite app for students and administrators. Published opportunities and source observations are stored in local PostgreSQL. Demo profiles and application tracking remain browser-local.

Login is a demo flow and does not authenticate. Greenhouse ingestion requires explicitly configured employer boards; other providers are disabled. The app does not connect to hosted Supabase or AWS. Job listings are not seeded; the student catalogue reads only approved rows from local Postgres.

## Architecture and visual direction

- `src/main.tsx` contains routes, page composition, and most product workflows.
- `src/lib/data.ts` contains seeded students, opportunities, source observations, matching, canonical URL handling, and similarity helpers.
- `backend/` contains the local FastAPI adapter, Postgres schema, and review/catalogue API. `src/lib/ingestion.ts` remains a local fixture utility and is no longer called by the UI.
- `src/lib/repository.ts` is the browser local-storage adapter.
- `src/redesign.css` holds the shared refinements and public landing treatment; `src/style.css` is the base.
- Student/admin workspaces use white surfaces and blue accents. Landing and login use a dark black-and-blue presentation with the local `hero-video-boomerang.mp4` background asset.
- Rounded controls and surfaces use the shared `corner-shape: squircle` enhancement with border-radius fallback; intentionally circular UI stays circular.

## Milestones / durable decisions

- **Prototype workflows:** added student and admin demo paths, profile-based match explanations, listing management, application tracking, source record review, and local persistence.
- **Public entry:** added a landing page, dummy workspace sign-in, responsive mobile menu, and local looping hero video. Keep the UI honest that it is a browser prototype.
- **Corner geometry:** apply the shared squircle corner treatment across landing, login, student, and admin UI while retaining fallbacks.
- **Ingestion direction:** local backend uses Python/FastAPI, Postgres/pgvector/pg_trgm, and an optional Redis Compose profile. Larger scheduled worker operation remains future work. See `INGESTION_ARCHITECTURE.md`.
- **Source policy:** use authorized employer ATS feeds, permitted employer career pages, and licensed/approved partner feeds. Paid proxy/browser/scraping services do not grant permission to collect from protected marketplaces.
- **Landing story (2026-11-26):** kept the existing hero as a first viewport and extended the page with a scrollable animated five-stage ingestion explanation. The flow is explicitly labeled an architecture preview; it does not represent a live integration.
- **Landing performance (2026-11-26):** re-encoded the silent 20-second hero loop at 1280×720 / 24 fps with fast-start MP4 metadata. File size dropped from about 9.7 MB to 2.9 MB; the dark particle/wave visual was checked at a representative frame.
- **Landing hero composition (2026-11-26):** shifted the hero from centered copy to a left-led editorial layout with a dedicated right-side typographic visual plane and oversized “CLARITY” lettering, preserving the dark-blue palette, local video, copy, CTAs, and scrollable ingestion story. The composition is intentionally image-free by user direction.
- **Local Greenhouse stack and dashboard rail (2026-12-01):** added Docker Compose with local Postgres 16/pgvector/pg_trgm, a raw payload archive, API and UI. Greenhouse observations persist through admin review and only approved listings appear to students. The dashboard sidebar now collapses to an icon rail and becomes a mobile drawer.

## Key constraints

- Never present the prototype as a live aggregator or real authenticated service.
- Never use invented customer proof, user counts, outcomes, or source coverage.
- Keep application records private to a student in a future connected backend; local storage is not adequate for real personal data.
- Do not auto-merge fuzzy duplicate candidates or close listings on failed/partial runs.
- Review `AGENTS.md` and `context/README.md` before modifying the project.

- **2026-12-02 — Local Greenhouse showcase.** Added a separate demonstration route with fictional board postings, persistent review and approval, and repeated syncs using the Greenhouse collection path. Real board configuration is independent.

- **Administrator presentation:** the local board can now feed the full admin and student workflows under `/demo`, with isolated browser state and the showcase database.

- **2026-12-02 — Portal layout refinement.** Improved header spacing, source registry controls, dashboard cards, and long review queues on desktop and phone.
