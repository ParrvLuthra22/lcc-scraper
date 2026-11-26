# Proposed ingestion architecture

Use one scheduled TypeScript worker and one Supabase Postgres database. Each approved source account uses an adapter for its feed format. The worker owns validation, database writes, review routing, and lifecycle reconciliation. The [master data collection specification](MASTER_DATA_COLLECTION_SPEC.md) defines the target dataset. The current app still uses simulated ingestion and browser local storage.

```mermaid
flowchart LR
    S[Schedules and admin imports] --> W[Ingestion worker]
    W --> A[Source adapter]
    A -->|Pages of observations| W
    W -->|Validate and upsert| R[(Source records and versions)]
    W --> J[(Ingestion runs)]
    R --> Q[Admin review]
    Q --> O[(Published opportunities)]
    O --> U[Student catalogue]
    O -->|Company ID| C[(Company evidence)]
    E[Company enrichment job] --> C
```

## Adapter boundary

A source is a configured employer board, partner feed, or upload channel. A single adapter can serve many sources. For example, every Greenhouse employer board uses the same adapter and has its own source ID. A manual CSV upload enters the same pipeline as an API response. Enable sources for which LCC has confirmed the intended use and record the agreed storage and display rules in their configuration.

The worker calls `readPage(source, cursor)` and gets listing observations and a continuation cursor. The source configuration declares whether the feed is a **full snapshot**, a **delta feed**, or **search results**. The worker confirms snapshot completeness after reading all pages successfully and checking that the responses satisfy the feed contract. Search results, partial deliveries, and one-off uploads carry no absence signal.

Every listing observation carries the provider listing ID when supplied, the original listing URL, the observed timestamp, and candidate fields in a shared shape. It can also carry the provider status, provider update timestamp, requisition ID, application URL, and allowed source payload. A deletion event can carry just the stable provider ID and event metadata and is applied to the matching source record. Preserve field evidence and explicitly mark missing values. For example, `workMode` stays unknown unless the evidence supports a value, and a date-only deadline retains date precision. The adapter maps source-specific fields. Shared validators check required identity and URL fields, normalize dates and units, and flag incomplete or conflicting records.

## One run from fetch to publication

1. **Start a run.** The scheduler or an admin import creates an `ingestion_jobs` row. The worker claims a database-backed lease for that source account, loads its configuration, and reads the first page. Different sources can run independently. Store credentials on the server and keep limits and retry policy per source.
2. **Resolve the observation key.** Use `(source_id, source_listing_key)`. Prefer the provider's stable ID. Use a normalized listing URL as a fallback only when that source has stable, distinct listing URLs. Prefix keys by kind to prevent collisions. Keep the original URL intact for attribution. Route records without stable identity to an import error list or admin review. The current nullable `external_job_id` unique constraint allows repeated rows when it is `NULL`, so add and enforce a non-null listing key before connecting the worker.
3. **Persist each page transactionally.** Verify that the run still holds the source lease before writing. Upsert the latest observation into `source_records`, update `last_seen_at`, and append a version when a normalized listing field, permitted evidence, or source status meaningfully changes. Compare against the current version so a change from A to B and back to A still creates three versions. Store the page checkpoint in the same transaction as its writes. Resume from that checkpoint if the source guarantees a valid continuation. Otherwise start a fresh run and repeat the idempotent writes. For delta feeds, advance the durable sync cursor only when the run has completed. For partial snapshots, preserve observations already collected and record that reconciliation is unavailable.
4. **Link or route to review.** Check for an existing source link first. Use an employer-scoped requisition ID or a verified job-specific employer application URL for a high-confidence link. Put ambiguous matches into `duplicate_candidates`. Queue new listings, material amendments, and field conflicts for `/admin/review`. Coalesce pending review for the same listing so retries and refreshes do not multiply work. Preserve the existing approval until an admin approves a material amendment or the listing's lifecycle changes.
5. **Publish through the admin workflow.** In one transaction, approve the selected version, create or update `opportunities`, write the source link and canonical revision, and record the decision. Check that the candidate version is still current before applying an approval. The student app reads the published catalogue using the stable opportunity ID, which keeps saves and applications attached through changes. Source data and unpublished candidates are available to authorized admins.
6. **Complete and reconcile.** Record access failures, fetch and parser errors, and counts for new, changed, unchanged, invalid, and duplicate records. An explicit closure or a verified deadline can change lifecycle status using the applicable source rules. Repeated absence from successful, complete runs of the same snapshot scope can mark a source record `removed_from_source`. Evaluate whether the canonical listing is still open using the authoritative employer source and other linked evidence. A timeout, a partial response, or absence from ranked search results leaves availability unchanged.

## Database responsibilities

| Table | Responsibility |
| --- | --- |
| `sources` | One configured source account or upload channel, with adapter, scope, access policy, and refresh state. |
| `ingestion_jobs` | One run with its status, counts, errors, and resumable progress. |
| `source_records` | Latest observation for one listing in one source, with source identity and last-seen time. Retain only the payload and fields permitted for this source. |
| `source_record_versions` | Proposed table for meaningful changes to an observation, including parser version, provenance, timestamps, and the supplying run. |
| `opportunity_source_links` and `duplicate_candidates` | Proven links and unresolved candidates. Multiple source records may link to one opportunity. |
| `opportunities` and `opportunity_revisions` | Canonical student-facing record and approved history. Keep availability separate from editorial publication status. |
| `companies` and company evidence tables | Proposed canonical companies and dated workforce, funding, and company events with source attribution. A separate enrichment job refreshes these facts by company ID. |

Postgres is the shared system of record. A CSV is an input or export. JSON files are useful as development fixtures. Retain a listing payload in Postgres JSONB when permitted. Use the structured tables for identity, review status, and fields the product filters or joins on.

## First implementation slice

1. Extend the existing schema for a stable source key, source record versions, feed mode, run progress, and observation timestamps. Keep required-for-publication fields distinct from optional evidence. Funding, headcount, mentorship, and undisclosed compensation can remain unknown. The first worker can collect those fields when provided without requiring enrichment to succeed before publication.
2. Connect the admin and student repositories to Supabase with authenticated access. Exercise the current review and publication flow with a single employer CSV. Import it twice to verify that repeats produce one observation and one pending review. Import an amended file to verify that the source history changes and the published version remains stable until review.
3. Add one approved Greenhouse employer board as a scheduled source. Verify a repeated fetch, a changed listing, a partial run, and a removal across complete snapshots. Partner feeds such as Internshala or Unstop can use the same pipeline when LCC has access to the agreed format.
