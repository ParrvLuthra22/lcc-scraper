# Product and architecture context

## Product

The LCC Off-Campus Opportunity Tracker helps students discover internships and full-time roles, understand how a listing fits their profile, save opportunities, and track application progress. LCC administrators review incoming source records and maintain the opportunity catalogue.

The main student journey is:

1. Review matched roles and the reasons behind eligibility and score.
2. Browse or open a role, save it, and visit the employer's application page.
3. Track status and notes in the application tracker.

The main admin journey is:

1. Review source observations and duplicate or incomplete warnings.
2. Approve, reject, link, or draft a normalized opportunity.
3. Manage published opportunities and simulated source configurations.

## Routes and UI

- `/` — public landing page with the LCC introduction and a scrollable, animated architecture preview of the authorized ingestion flow. The page explicitly states that the live app uses local fixtures and does not collect external listings.
- `/login` — demo workspace selection and sign-in; no real account is created.
- `/student` — student dashboard, matches, application activity, and upcoming listing deadlines.
- `/opportunities` and `/opportunities/:id` — catalogue and role details.
- `/saved`, `/applications`, `/profile` — saved roles, application statuses/notes, and student profile.
- `/admin` — review, publishing, source, and expiry summaries.
- `/admin/review`, `/admin/opportunities`, `/admin/sources` — admin workflows.

`src/main.tsx` currently owns route conditions, app-level state, and the page layouts. It uses React Router. The student and admin workspaces share the application shell but have role-specific navigation.

## Data and persistence

- `src/lib/data.ts` defines demo profiles, job types, and matching/fingerprint helpers; student listings come from the local API, not seeded jobs.
- `backend/` provides local FastAPI + PostgreSQL source observations, version history, review, and published catalogue endpoints.
- Saves, profile changes, and application statuses/notes remain browser-local. Source observations, review state and published opportunities persist in local Postgres.
- The Greenhouse adapter fetches only explicitly configured employer board APIs. URL import and other providers remain disabled/simulated.
- The public ingestion diagram describes the full target workflow. The local Greenhouse connector is active only after explicit per-board configuration.
- The Supabase migration under `supabase/migrations/` is a backend starting point. The current UI does not connect to it, and the role switch is not authentication or authorization.
- Seeded listings and summary values are demonstration data, not live opportunities or outcome claims.

## Design direction

The chosen direction is a clean white dashboard inspired by the supplied reference: compact fixed header, role-specific left sidebar, one dominant workflow, useful horizontal opportunity cards, and a contextual deadline rail. Use blue for interaction and selection. Keep borders light, typography sans-serif, and decorative effects restrained. Do not adopt the reference's green theme because the user explicitly prefers blue.

## Styling architecture

- `src/style.css` provides the original baseline and component rules.
- `src/redesign.css` applies the shared LCC visual system and responsive refinements.
- Prefer editing existing tokens and selectors over creating a competing styling system.


Portal layouts use a light workspace canvas, grouped status messages, wrapping page actions, and responsive opportunity cards. The source registry groups feed and review links together. On phones the navigation toggle has dedicated header space and the review queue scrolls independently of the inspector.
