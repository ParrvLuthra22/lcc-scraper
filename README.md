# LCC Off-Campus Opportunity Tracker

Local-only tracker for LCC students and administrators. The student catalogue reads approved listings from local PostgreSQL and has no seeded/mock job postings. Demo login and student profiles remain prototype behavior.

## Start the local stack

Requirements: Docker Desktop (or Docker Engine + Compose) and Node.js 20+ for host Vite.

```sh
cp .env.example .env
# Set a private local POSTGRES_PASSWORD in .env
npm run local:up
```

Open `http://localhost:5174` for the containerized UI. To use the host Vite dev server instead, run `npm install && npm run dev` and open `http://localhost:5173`. Both UIs call the local API at `127.0.0.1:8000`. Postgres is available at `127.0.0.1:54329`. All published ports bind to loopback.

Stop services with `npm run local:down`; this preserves database state. `docker compose down -v` deletes the local database volume. Start optional Redis with `docker compose --profile queue up -d`.

## Configure Greenhouse boards

The backend reads employer listings through [Greenhouse's documented Job Board API](https://developers.greenhouse.io/job-board.html). It stores versioned observations in local PostgreSQL and source payloads in `raw_archive/`. Listings enter the admin review queue; only explicitly approved listings appear in the student catalogue. Unknown fields remain unknown. Failed or partial fetches never imply a listing was removed.

After confirming the right to collect, retain, and display each employer board, set these values in `.env`:

```dotenv
GREENHOUSE_ACCESS_CONFIRMED=true
GREENHOUSE_BOARDS=CompanyA:board_token,CompanyB:board_token
```

Then restart the backend with `docker compose up -d --build backend`. In the admin workspace, choose **Sync configured boards**, review the original employer listing and publish approved roles. No board is enabled by default.

## Local zero-budget stack

The stack follows the local option in `scraper_test/README.md`: PostgreSQL 16 with `pgvector` and `pg_trgm`, plus a local disk payload archive. Redis is an optional Compose profile for a future worker queue. The schema includes a 384-dimensional vector column and fuzzy title indexes; local sentence-transformer embeddings are deferred until cross-source semantic deduplication is implemented.

## Current boundaries

- The dashboard uses real local database listings; when the database is unavailable or no listings are approved, it shows an explicit offline or empty state instead of seeded jobs.
- Demo authentication and student profiles are not real identity or authorization. Do not put real student applications or personal data in this local prototype.
- Only Greenhouse employer boards are connected. LinkedIn, Indeed, Internshala, Unstop, Naukri and other marketplaces remain disabled.
- The role switcher does not authorize admin actions. Keep the services bound to localhost; this Compose stack is not a deployment configuration.
- Compensation, deadline, eligibility, skills and work mode are never borrowed from another listing. Missing provider values stay unknown.

The Supabase migration is a future hosted-backend starting point. This app currently uses only the local Docker Postgres service.
