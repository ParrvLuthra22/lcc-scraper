CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL,
    name TEXT NOT NULL,
    board_token TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(provider, board_token)
);

CREATE TABLE IF NOT EXISTS source_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    source_listing_key TEXT NOT NULL,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    job_type TEXT NOT NULL DEFAULT 'Unknown',
    work_mode TEXT NOT NULL DEFAULT 'Unknown',
    raw_payload JSONB NOT NULL DEFAULT '{}',
    content_fingerprint TEXT NOT NULL,
    review_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (review_status IN ('pending', 'approved', 'rejected', 'draft')),
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(source_id, source_listing_key)
);
CREATE INDEX IF NOT EXISTS source_records_review_idx ON source_records(review_status, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS source_records_title_trgm_idx ON source_records USING GIN (title gin_trgm_ops);

CREATE TABLE IF NOT EXISTS source_record_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_record_id UUID NOT NULL REFERENCES source_records(id) ON DELETE CASCADE,
    content_fingerprint TEXT NOT NULL,
    payload JSONB NOT NULL,
    observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(source_record_id, content_fingerprint)
);

CREATE TABLE IF NOT EXISTS opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_record_id UUID NOT NULL UNIQUE REFERENCES source_records(id),
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    job_type TEXT NOT NULL DEFAULT 'Unknown',
    work_mode TEXT NOT NULL DEFAULT 'Unknown',
    compensation TEXT NOT NULL DEFAULT 'Not disclosed',
    application_deadline DATE,
    application_url TEXT NOT NULL,
    publication_status TEXT NOT NULL DEFAULT 'published'
        CHECK (publication_status IN ('published', 'archived')),
    jd_embedding vector(384),
    published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS opportunities_published_idx ON opportunities(publication_status, published_at DESC);
CREATE INDEX IF NOT EXISTS opportunities_title_trgm_idx ON opportunities USING GIN (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS opportunities_embedding_hnsw_idx ON opportunities USING hnsw (jd_embedding vector_cosine_ops);

CREATE TABLE IF NOT EXISTS ingestion_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    status TEXT NOT NULL CHECK (status IN ('running', 'succeeded', 'partial', 'failed')),
    records_received INTEGER NOT NULL DEFAULT 0,
    records_new INTEGER NOT NULL DEFAULT 0,
    records_changed INTEGER NOT NULL DEFAULT 0,
    failed_boards JSONB NOT NULL DEFAULT '[]',
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    finished_at TIMESTAMPTZ
);
