# Opportunity ingestion architecture

## Decisions and boundaries

The current iteration is local-only: Docker Compose runs Postgres 16 with pgvector/pg_trgm, a Python API, local raw-payload archive, and Vite UI. A read-only Greenhouse adapter fetches explicitly configured employer boards, stores source versions and ingestion runs, and exposes persistent admin review. Only approved listings appear in the student catalogue. Demo login remains unauthenticated; this stack is not suitable for real student application data.

Use the blueprint's Python, Scrapy, Pydantic, PostgreSQL + pgvector, and Redis + Celery direction for a future worker service. The React client must not fetch third-party sources or hold provider secrets. Keep the request/fetch adapter swappable; start with authorized ATS APIs and employer-owned pages. Add a search service such as Meilisearch only if measured PostgreSQL search needs justify operating it.

The two supplied plans conflict on protected job marketplaces. One proposes Zyte, Apify, rotating identities, and browser rendering, while also stating that several named marketplaces prohibit scraping and that paid unblockers do not change their terms. Therefore, proxies, browser automation, managed Actors, and alternate endpoints are not permission to collect. Do not scrape protected marketplaces or bypass login, CAPTCHA, rate limits, or access controls. Enable a source only after LCC confirms access, collection, retention, and display rights. Prefer, in order:

1. Employer ATS APIs and feeds with documented public or approved access (for example, Greenhouse, Lever, or Ashby employer boards).
2. Employer-owned career pages when their terms and `robots.txt` allow the intended collection; prefer `JobPosting` JSON-LD, then documented feeds or sitemaps.
3. Partner feeds and licensed aggregator APIs under a written agreement.
4. Manual CSV or URL submissions through the same validation and review path.

Internshala, Unstop, LinkedIn, Indeed, Naukri, Wellfound, Glassdoor, and other marketplaces stay disabled until an authorized feed, license, or written permission is in place. Do not use guessed/private endpoints, proxy rotation, or third-party scrapers to get around restrictions. Link students to the original application listing and store only fields and evidence allowed by the source agreement. Keep API keys in worker secrets, never in the browser or repository.

## Target data flow

```mermaid
flowchart LR
    S[Approved schedules and admin imports] --> Q[Redis and Celery queue]
    Q --> W[Owned Python worker]
    W --> A[Source adapter and permitted fetcher]
    A --> W
    W --> V[Parse, normalize, validate]
    V --> D[Identity and duplicate resolution]
    D --> R[(PostgreSQL source records and versions)]
    W --> J[(Ingestion runs and checkpoints)]
    R --> H[Admin review and moderation]
    H --> O[(Published canonical opportunities)]
    O --> U[Student catalogue and matching]
```

The data path is: authorized source → source-specific adapter → common observation → validation and normalization → stable identity and conservative deduplication → source history and admin review → explicit approval → canonical published opportunity. Scrapy handles efficient HTTP collection; use Playwright only for an authorized page that requires JavaScript. A managed fetch vendor is optional plumbing, never a way to override a source policy. Structured parsing comes before any LLM fallback. If an LLM helps parse permitted but irregular content, validate its output against the schema and source evidence; it cannot decide eligibility, company trust, duplicate merges, or publication.

## Source adapter contract

A configured source is a specific employer board, approved partner feed, licensed API, or admin import—not merely a marketplace brand. Its config records owner, adapter, source scope, access basis, allowed fields/evidence, retention/display rules, refresh interval, feed mode, and operational limits. One adapter can support many employer boards.

Adapters return paged observations with the provider's stable listing ID where available, original source URL, observed time, source update/status fields, candidate fields, and provenance. Keep the raw payload only when the agreement permits it. Missing values remain unknown; do not infer remote work, compensation, eligibility, or a deadline from silence. Preserve date-only precision. A source-specific adapter maps its payload into the common schema; shared Pydantic validation handles required identity and URLs, normalized dates/locations/compensation, and warnings.

Each source declares one feed mode:

- **Full snapshot:** absence can be considered only after every page completed and the feed's scope/completeness checks passed.
- **Delta:** persist the continuation cursor and advance it only after a successful run.
- **Search results / partial delivery / admin import:** absence says nothing about listing availability.

## Run lifecycle

1. **Schedule and claim.** Create an `ingestion_jobs` run and acquire a lease for the configured source account. Apply per-source concurrency, rate, timeout, and retry limits. Persist the start time and adapter/parser version.
2. **Collect.** Fetch only through an adapter allowed by the source policy. Record page checkpoints. Retries must be bounded and idempotent; failures and zero-result anomalies raise an operational signal rather than silently closing listings.
3. **Identify.** Key a source observation by `(source_id, source_listing_key)`, preferring the provider's stable ID. Use a normalized URL only where the source guarantees a stable and listing-specific URL. Keep the original URL for attribution. Records with no safe identity go to import errors/review rather than receiving unstable generated IDs.
4. **Normalize and validate.** Store allowed source evidence and field-level provenance. Separate hard invalid records (for example, missing title/company or an unusable application URL) from incomplete but reviewable listings. Unknown is not the same as false or ineligible.
5. **Upsert and version.** Persist each page transactionally: update the latest source observation and `last_seen_at`; append a source version when normalized fields, allowed evidence, or source status materially changes. Save its checkpoint with the writes. On retry, repeated unchanged observations must not create duplicate records or duplicate pending review items. For a delta feed, commit its durable cursor only after successful completion.
6. **Resolve duplicates conservatively.** Same-source stable ID is the idempotency key. Link separate source observations automatically only with strong evidence, such as a shared employer requisition ID or a verified job-specific employer URL. Similar title/company/location or description produces a duplicate candidate for human review; it never merges by itself. Retain all source provenance and allow an admin to reverse a confirmed merge.
7. **Review and publish.** New listings, material amendments, conflicts, and ambiguous duplicates enter the admin review queue. Source observations are not student-visible. An approval applies a selected current source version to a stable canonical opportunity ID, writes an audit/revision record, and preserves existing student saves/applications.
8. **Reconcile lifecycle.** Explicit source closure or verified deadline evidence can update availability. Only repeated absence from successful, complete snapshots of the same scope can mark a source record as removed. A timeout, partial crawl, empty/error response, or absence from search results never closes a listing. Consider other linked authoritative sources before changing canonical availability.
9. **Report.** Store run status, timestamps, pages, cursor/checkpoint, adapter/parser version, and counts for received, new, changed, unchanged, invalid, linked, duplicate candidates, and removals. Capture fetch, access, parsing, and validation failures. Monitor per-source success rate, unexpected zero results, freshness, cost per 1,000 clean records, duplicate rate, closure accuracy, and parser breakage.

## Database responsibilities

| Table | Responsibility |
| --- | --- |
| `sources` | A configured account/feed, access basis, adapter, scope, feed mode, permitted-use policy, limits, and refresh state. |
| `ingestion_jobs` | One run's status, timestamps, checkpoint/cursor, adapter version, counters, and errors. |
| `source_records` | Latest observation for one source listing, with stable source key, provenance, last-seen time, and allowed evidence. |
| `source_record_versions` | Append-only snapshots of material source observation changes. |
| `opportunity_source_links` | Auditable links from one or more source records to a canonical opportunity. |
| `duplicate_candidates` | Unresolved possible matches with evidence, score, and review state. |
| `opportunities` / `opportunity_revisions` | Stable student-facing canonical listing and explicit approved history. Keep availability separate from editorial publication status. |
| `companies` and evidence tables | Canonical employer identity and dated, evidence-backed company facts. |

PostgreSQL is the system of record; pgvector can support semantic retrieval. Keep structured filter/join fields relational and allowed raw payload in JSONB. Do not retain unnecessary full-page copies. CSV is an import/export format, not the durable database. The current Supabase migration is a prototype backend starting point and does not yet implement this target model or connect to the UI.

## Implementation sequence

1. **Local pilot now:** configure approved Greenhouse boards and exercise normalization, stable source identity, idempotent repeat runs, versioned changes, and explicit review/publication. Failed/partial runs never imply removals. Keep other sources disabled.
2. **Access and schema foundation:** LCC approves specific sources and terms; define retention/display policy. Add non-null stable source keys, feed modes, run checkpoints/counters, source versions, and source-link/review history in a backend migration.
3. **One-source backend pilot:** implement the Python worker and database adapter for one authorized employer ATS board or a permitted CSV fixture. Verify repeat run, material change, invalid record, partial run, and complete-snapshot removal behavior before scheduling.
4. **Expand by evidence:** add approved employer boards and licensed/partner feeds; measure reliability, freshness, extraction accuracy, duplicate/closure accuracy, and cost before adding browser rendering, managed services, or an LLM fallback.
5. **Connect product and operate:** connect authenticated admin review and student catalogue reads to the backend, with separate roles/RLS, audit trail, secrets management, backups, monitoring, and institutional privacy/legal review. Until then, the app remains a local demo, not a live aggregator.
