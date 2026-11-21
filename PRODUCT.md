# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- LCC students looking for off-campus internships and full-time roles, comparing role requirements to their skills and preferences, and tracking applications.
- LCC administrators reviewing incoming opportunity records, maintaining the student catalogue, and monitoring source records.

## Product Purpose

The LCC Off-Campus Opportunity Tracker brings opportunity discovery, profile-based matching, shortlisting, and application tracking into one student workspace. An admin workspace supports reviewing source records and maintaining the opportunity catalogue. Success means students can quickly find relevant roles and keep their applications organized, while administrators can validate records before they appear in the catalogue.

## Positioning

The product combines student-specific eligibility and match explanations with an administrator review workflow for source observations and canonical opportunities.

## Operating Context

Students move between a recommended feed, the opportunity catalogue, saved opportunities, their profile, and their application tracker. Administrators move between an overview, review queue, opportunity management, and source registry. The current prototype has a role switcher and seeded student profiles to demonstrate both workspaces.

## Capabilities and Constraints

- The current app is a React and Vite prototype. Student profiles, opportunities, saves, application statuses, notes, source states, and admin changes persist in browser local storage.
- Matching and eligibility explanations are calculated in the client from seeded opportunity and student data.
- Source ingestion and URL import are simulated. No provider is fetched or scraped.
- The role switcher is not authentication. Local storage is not an authorization boundary. The app must not be used for real student application data without an authenticated backend and server/database authorization.
- A Supabase schema and RLS migration are present as a backend starting point; the UI does not currently connect to Supabase.
- Seeded listings and dashboard values are demonstration data, not live job listings or claims about outcomes.

## Evidence on Hand

- Product workflows and implementation: `src/main.tsx`.
- Seeded student profiles, opportunities, matching logic, and source records: `src/lib/data.ts`.
- Product boundary and run instructions: `README.md`.
- No approved logo asset, visual identity guide, testimonials, or outcome statistics were supplied.

## Product Principles

- Make role requirements and student fit understandable at the point of discovery.
- Keep application tracking private to the individual student in a connected deployment.
- Keep source observations reviewable before publishing opportunities.
- Distinguish verified listings and actual product data from simulated records.
