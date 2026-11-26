# Repository guidance

## Product constraints

- This is a React and Vite prototype for two audiences: students and LCC administrators. Preserve both workspaces and their role-specific navigation.
- Student workflows: understand personalized matches, browse and save roles, inspect listing details, and track applications.
- Admin workflows: review source records, manage opportunities, and inspect source status.
- Match explanations are derived from the local profile and seeded listing data. Keep the explanation truthful and tied to the fields shown.
- Listings, student profiles, application records, source records, and ingestion are prototype data stored in browser local storage. Do not imply a live job feed, real authentication, connected Supabase persistence, or real scraping.
- Use the agreed white interface with blue accents. Green may appear only as a semantic success/status cue, not as the main visual theme.

## Engineering guidance

- Inspect the route, component, and data flow before editing. Preserve business behavior when changing presentation.
- The current application entry, route conditions, and most page composition live in `src/main.tsx`. Seed data and matching are in `src/lib/data.ts`; local persistence is in `src/lib/repository.ts`.
- `src/style.css` contains the base system and `src/redesign.css` contains product-level visual refinements. Reuse the existing CSS approach and tokens; avoid adding another styling framework or one-off overrides without a clear need.
- Use the CSS `corner-shape: squircle` treatment for rounded UI corners throughout the landing page, login screen, student workspace, and admin workspace. Keep the shared rule centralized in `src/redesign.css`, preserve each component's existing `border-radius` as the fallback in browsers without support, and keep intentionally circular elements (such as avatars and status dots) circular. Do not introduce new round-corner styles for UI elements without applying the shared squircle rule.
- `lucide-react` is already installed. Keep one icon family and do not use emoji as the primary navigation icon system.
- Do not add fabricated testimonials, user counts, statistics, or backend capabilities.
- Keep semantic HTML, keyboard operation, visible focus, readable contrast, reduced-motion support, and small-screen layouts in scope.
- Avoid new dependencies unless they solve a concrete product or engineering problem.

## Work and verification

- Build with `npm run build` after code changes.
- For user-visible UI changes, run the app and inspect the student and admin screens at desktop and mobile widths when the environment allows. Exercise the relevant route and primary control.
- State clearly which checks ran. A successful build is not proof that a UI interaction works.
- Do not add or run automated test suites unless requested.

## Critical review

Evaluate proposed designs and implementation choices directly. Call out weak assumptions, edge cases, maintainability issues, and better trade-offs. Optimize for correctness and effectiveness; avoid empty praise.

## Bundled design and review skills

Project-relevant skill references are stored in `skills/` because the environment reserves `.agents/` as read-only:

- `skills/impeccable/` — UI audit, design, and implementation workflow, including reference material and scripts.
- `skills/transform-ai-slop-websites/SKILL.md` — audit-first redesign with functionality preservation.
- `skills/web-design-guidelines/SKILL.md` — accessibility and interface review checklist.
- `skills/playwright-cli/SKILL.md` — browser interaction workflow when Playwright CLI is available.

Read the relevant skill before applying it. These files are bundled references; tools mentioned in them may not be installed in every environment.
