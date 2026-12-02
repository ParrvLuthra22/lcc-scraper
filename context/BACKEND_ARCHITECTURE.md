# Backend architecture proposal

Status: proposed for review before implementation. The current Compose application is a local demo. This proposal keeps the first implementation local and identifies the separate decisions required before it can serve real students.

## Product scope

Students discover approved internships and full-time roles, understand eligibility and profile fit, save opportunities, and privately track applications. Administrators maintain sources, review observations and duplicate candidates, approve specific revisions, and correct or archive published listings. Employers own the original application process.

## System boundaries

| Component | Responsibility |
| --- | --- |
| FastAPI | Catalogue reads, student-owned resources, admin review commands, and ingestion run controls. Keep the existing prototype endpoints working while the target contract is introduced. |
| PostgreSQL | Canonical companies and opportunities, source observations and their history, durable job state, review and audit records, and eventual student-owned data. Use relational columns for filters and relationships, JSONB for source evidence where permitted, and pg_trgm for candidate lookup. |
| Scheduler and Python worker | Schedule and claim source runs, collect through approved adapters, normalize with Pydantic, persist results, and reconcile lifecycle. Use PostgreSQL for run state and checkpoints. Proposed Redis and Celery provide delivery and scheduling once the one-source worker is verified. |
| Payload storage | Store raw evidence by checksum when the source agreement permits retention. Keep archive references and retention metadata in PostgreSQL. Use a local volume in Compose. |
| React client | Call FastAPI for catalogue and review. Continue using browser-local demo profiles and applications during the local milestone. |

## Data model and invariants

- **Sources and runs.** Each source has an adapter, external scope, access basis, allowed fields, retention and display rules, feed mode, schedule, and limits. Run records hold a lease, parser version, status, timestamps, counters, and error summaries. Checkpoints are committed with page writes. Delta cursors advance only after successful completion.
- **Observations and evidence.** Enforce a unique `(source_id, source_listing_key)` using the stable provider ID where available. Preserve the original URL, retrieval time, parser version, and field-level evidence. Append a version when material data changes. Replaying unchanged observations updates freshness without duplicating history or review items. Preserve unknown values and date precision.
- **Companies.** Store a canonical employer ID, names/domains, and source-backed facts. Model dated workforce observations, funding rounds, and team evidence separately when available. Link opportunities to the employer ID. Use the [collection specification](MASTER_DATA_COLLECTION_SPEC.md) to define a versioned data dictionary before schema implementation.
- **Canonical catalogue.** Use stable opportunity IDs and auditable links to source records. Record duplicate candidates separately. Similarity alone triggers review. Keep availability separate from publication. Admin approval names the reviewed source version and atomically writes the opportunity revision, decision, and audit event. A stale approval returns a conflict and requires review of the latest version. Preserve IDs referenced by saves and applications.
- **Lifecycle.** Failed, partial, empty, and search/import runs cannot close listings by absence. Repeated absence may count only after verified complete snapshots of the same approved scope. Check other authoritative links before changing canonical availability.
- **Student data.** In the connected product, profiles, saves, applications, and notes belong to the authenticated student. Authorize each read and write server-side, including object ownership. Keep student notes private from the admin review workflow. Compute mandatory eligibility deterministically, with unknown criteria unable to pass, and provide evidence for match explanations.

## API contract to finalize

| Area | Target behavior |
| --- | --- |
| Catalogue | Paginated published opportunity reads with filters, stable IDs, availability, original employer links, and permitted field evidence. |
| Student | Own profile, saves, and application changes, plus match explanations. Requires real identity and server-side ownership checks before enabling persistence for real students. |
| Admin | Source config, run history, review queue, source versions, duplicate decisions, approval, revisions, and archive. Requires explicit admin authorization in the connected product. |
| Ingestion | Admin creates a run and receives a run ID. Worker processes it asynchronously. Status, counters, and failures can be read by run ID. Workers use bounded retries and one active run per configured scope. |
| Operations | Readiness checks database access. Track failed and stuck runs, freshness, invalid records, and unexpected empty results. Document database and archive backup and restore before a hosted rollout. |

## Build order and completion checks

1. **Finalize contracts.** Approve the data dictionary, schema relationships, API request/response shapes, and local versus hosted milestones. Adopt one versioned migration sequence for FastAPI/PostgreSQL. Use the existing Supabase draft as a reference. Plan upgrades of existing Compose volumes and preserve source records and opportunity IDs.
2. **Build the local backend foundation.** Add migrations, source and run models, adapter boundaries, and transactional revision/review storage. Verify both a fresh database and an upgrade of the existing schema.
3. **Prove ingestion through publication.** Use a permitted fixture to exercise first run, replay, material changes, invalid/empty/partial runs, retry after interruption, stale approval, duplicate review, publication, and archive. Verify that the catalogue exposes only approved data. Run live ingestion only for a Greenhouse board with confirmed access, retention, and display permission.
4. **Finalize the production boundary.** Confirm the institutional identity provider, admin provisioning, and deployment and retention requirements before implementing connected student storage. Verify student isolation, denied admin actions, audit completeness, and restore procedures before any real data is stored.
5. **Build the full product against the backend.** Connect the student and admin workflows to the verified API, replacing browser-local demo state only at the appropriate authenticated milestone.

The local milestone can proceed with the existing Compose stack and a permitted fixture once the contracts are approved. Live board approval and institutional identity are separate inputs owned by LCC.
