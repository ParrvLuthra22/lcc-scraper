# Project history and current state

Last updated: 2026-11-26

## Current product

LCC Off-Campus Opportunity Tracker is a React/Vite browser prototype for LCC students and administrators. Students can explore seeded internships and full-time roles, see eligibility and skill-fit explanations, save opportunities, and track applications. Administrators can inspect source observations, review candidates, manage the catalogue, and view the source registry.

The demo stores data in browser local storage. Login is a demo flow and does not authenticate. Source ingestion and URL import are simulated; the app does not fetch external sites and does not connect to Supabase. Seed records and counts are demonstration data.

## Architecture and visual direction

- `src/main.tsx` contains routes, page composition, and most product workflows.
- `src/lib/data.ts` contains seeded students, opportunities, source observations, matching, canonical URL handling, and similarity helpers.
- `src/lib/ingestion.ts` runs local ingestion fixtures with idempotent source identity checks, required-field validation, exact normalized URL links, and fuzzy duplicate review candidates.
- `src/lib/repository.ts` is the browser local-storage adapter.
- `src/redesign.css` holds the shared refinements and public landing treatment; `src/style.css` is the base.
- Student/admin workspaces use white surfaces and blue accents. Landing and login use a dark black-and-blue presentation with the local `hero-video-boomerang.mp4` background asset.
- Rounded controls and surfaces use the shared `corner-shape: squircle` enhancement with border-radius fallback; intentionally circular UI stays circular.

## Milestones / durable decisions

- **Prototype workflows:** added student and admin demo paths, profile-based match explanations, listing management, application tracking, source record review, and local persistence.
- **Public entry:** added a landing page, dummy workspace sign-in, responsive mobile menu, and local looping hero video. Keep the UI honest that it is a browser prototype.
- **Corner geometry:** apply the shared squircle corner treatment across landing, login, student, and admin UI while retaining fallbacks.
- **Ingestion direction:** the current UI has deterministic local demo ingestion only. A future authorized worker is planned as Python/Scrapy/Pydantic with Redis + Celery and PostgreSQL + pgvector. See `INGESTION_ARCHITECTURE.md`.
- **Source policy:** use authorized employer ATS feeds, permitted employer career pages, and licensed/approved partner feeds. Paid proxy/browser/scraping services do not grant permission to collect from protected marketplaces.
- **Landing story (2026-11-26):** kept the existing hero as a first viewport and extended the page with a scrollable animated five-stage ingestion explanation. The flow is explicitly labeled an architecture preview; it does not represent a live integration.
- **Landing performance (2026-11-26):** re-encoded the silent 20-second hero loop at 1280×720 / 24 fps with fast-start MP4 metadata. File size dropped from about 9.7 MB to 2.9 MB; the dark particle/wave visual was checked at a representative frame.
- **Landing hero composition (2026-11-26):** shifted the hero from centered copy to a left-led editorial layout with a dedicated right-side typographic visual plane and oversized “CLARITY” lettering, preserving the dark-blue palette, local video, copy, CTAs, and scrollable ingestion story. The composition is intentionally image-free by user direction.

## Key constraints

- Never present the prototype as a live aggregator or real authenticated service.
- Never use invented customer proof, user counts, outcomes, or source coverage.
- Keep application records private to a student in a future connected backend; local storage is not adequate for real personal data.
- Do not auto-merge fuzzy duplicate candidates or close listings on failed/partial runs.
- Review `AGENTS.md` and `context/README.md` before modifying the project.
