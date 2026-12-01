# Public landing page

## Route and audience

Route: `/` in `src/main.tsx` (`LandingPage`). It introduces the LCC Off-Campus Opportunity Tracker to students and LCC administrators and routes each audience to the corresponding demo workspace.

## Composition

1. **Opening viewport:** local boomerang background video, logo/navigation, hero statement, student and administrator actions, and three product workflow highlights. Preserve the existing first-screen composition and copy unless the user asks to change it.
2. **Ingestion story:** a scrollable five-stage diagram explains the planned path from source access to student catalogue: approved sources → adapter/collection → normalization/validation → identity and admin review → approved publication.
3. **Prototype truth:** label the broad flow as an architecture preview. The local app has an opt-in Greenhouse board adapter backed by local PostgreSQL; no board is enabled by default. Protected marketplaces stay disabled.

The page is long-form and scrollable. Do not put the whole landing experience behind a desktop viewport lock or overflow clip. The opening scene may occupy one viewport; later story content must remain reachable on touch, keyboard, and pointer input.

## Visual system

- Keep the dark near-black base and muted blue lighting from the current landing page. Use blue as the dominant accent and maintain strong text contrast.
- The workspaces retain their white and blue product system; do not globalize the landing theme.
- The source-to-student path is the visual anchor of the explainer: a precise SVG route links five meaningful stages. Supporting details should clarify how each stage behaves, not become generic icon-card decoration.
- Keep existing logo, fonts, local video, action destinations, menu operation, and the rounded-corner squircle rule.
- The hero uses an editorial split composition: copy and actions lead from the left, with a right-side visual plane anchored by oversized “CLARITY” lettering. Stack that visual after the copy on narrow screens.

## Motion and performance

- A slow SVG packet travels along the ingestion path while that section is visible. IntersectionObserver stops/removes it when the section leaves view.
- Reduced-motion users see the complete static diagram; the hero background video is also paused/hidden under the existing reduced-motion behavior.
- Keep information visible without JavaScript and avoid blocking scroll, scroll hijacking, large animation dependencies, and continuous effects outside the diagram.
- `src/redesign.css` is the styling source for the public route. New diagram behavior remains in the existing React page and local CSS/SVG rather than introducing a new framework.

## Content and source policy

The flow may name Greenhouse, Lever, and Ashby as examples of employer ATS boards. Only explicitly configured Greenhouse boards are connected in the local pilot. Describe collection as authorized employer/partner feeds and permitted career-page data. Public marketplace visibility is not permission. Protected marketplaces require an approved feed/license/written permission before inclusion.
