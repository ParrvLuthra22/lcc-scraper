# Development and operation

## Requirements

- Docker Desktop or Docker Engine with Compose.
- Node.js 20 or newer and npm for the host Vite workflow.

## Commands

```sh
npm install
npm run dev
```

Open the URL Vite prints. It selects another port if the default is occupied. Switch roles with **View as** in the header.

Host Vite reads `API_PROXY_TARGET` from the shell or Vite's local environment files. Set it in `.env` if the local API uses a host port other than the default `8000`.

Copy `.env.example` to `.env`, then run `npm run local:up` to start the local database, API, and containerized UI at `http://localhost:5174`. The host Vite workflow remains at `http://localhost:5173`. All published service ports bind to loopback. `npm run local:down` stops containers and preserves the database volume.

Useful project commands:

```sh
npm run build
npm run preview
```

## Demo data

Opportunity sources, versions, reviews, published listings, and sync runs live in local PostgreSQL. Greenhouse source payloads are stored under `raw_archive/`. Demo profiles and application tracker edits remain in browser local storage. Configure Greenhouse board tokens only after confirming collection, retention, and display permission.

## Before a real deployment

The current prototype does not enforce identity or permissions. Do not store real student records in it. A connected deployment needs authentication, server-side authorization, student ownership policies, a real repository implementation, and real provider integrations before it can be treated as production data infrastructure.

The local Greenhouse showcase at `/showcase` uses the Compose services `showcase` and `showcase-db`. It serves a fictional board over local HTTP, runs the shared collector and approval logic, and persists the demo catalogue in its own database and volume. Host Vite proxies showcase requests to loopback port 8002.

For a presentation in the full portals, open `/demo/admin/sources`, fetch demo postings, open the review queue and approve a role. Switch **View as** to Student to see the published role on the dashboard. These routes reuse the workspace UI and the dedicated showcase database. The landing page links to the presentation.

The showcase feed contains the five original postings and 100 additional fictional openings across ten project teams. New postings enter the review queue when the presenter fetches the board.
