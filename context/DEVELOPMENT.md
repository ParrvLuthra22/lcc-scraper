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
