"""Local-only Greenhouse ingestion, review, and catalogue API."""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
from pathlib import Path
from datetime import date, datetime, timezone
from html.parser import HTMLParser
from typing import Any

import httpx
import psycopg
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, HttpUrl
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

TOKEN_RE = re.compile(r"^[A-Za-z0-9_-]{1,100}$")
DATABASE_URL = os.environ.get("DATABASE_URL", "")


class TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        text = data.strip()
        if text:
            self.parts.append(text)


def plain_text(value: str | None) -> str:
    parser = TextExtractor()
    parser.feed(html.unescape(value or ""))
    return " ".join(parser.parts)


def db() -> psycopg.Connection:
    if not DATABASE_URL:
        raise HTTPException(status_code=503, detail="Local PostgreSQL is not configured")
    try:
        return psycopg.connect(DATABASE_URL, row_factory=dict_row)
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail="Cannot connect to local PostgreSQL") from exc


def configured_boards() -> list[tuple[str, str]]:
    if os.getenv("GREENHOUSE_ACCESS_CONFIRMED", "").lower() != "true":
        return []
    parsed: list[tuple[str, str]] = []
    for item in os.getenv("GREENHOUSE_BOARDS", "").split(","):
        name, separator, token = item.strip().partition(":")
        if separator and name.strip() and TOKEN_RE.fullmatch(token.strip()):
            parsed.append((name.strip(), token.strip()))
    return parsed


def normalize_job(board_name: str, item: dict[str, Any]) -> dict[str, Any] | None:
    listing_id = item.get("id")
    title = str(item.get("title") or "").strip()
    url = str(item.get("absolute_url") or "").strip()
    if listing_id is None or not title or not url.startswith(("https://", "http://")):
        return None
    offices = item.get("offices") or []
    locations = [str(office.get("location") or office.get("name") or "").strip() for office in offices]
    location = ", ".join(x for x in locations if x)
    description = plain_text(item.get("content") or "")
    body = f"{title} {location} {description}".lower()
    job_type = "Internship" if re.search(r"\b(intern|internship)\b", title, re.I) else "Unknown"
    mode = next((label for label, pattern in (
        ("Remote", r"\bremote\b"),
        ("Hybrid", r"\bhybrid\b"),
        ("On-site", r"\b(on.site|onsite|in.office)\b"),
    ) if re.search(pattern, body)), "Unknown")
    return {
        "source": f"Greenhouse · {board_name}",
        "external_id": str(listing_id),
        "url": url,
        "company": board_name,
        "title": title,
        "location": location,
        "description": description,
        "type": job_type,
        "mode": mode,
        "source_payload": item,
    }


def fingerprint(record: dict[str, Any]) -> str:
    content = {key: record.get(key, "") for key in (
        "url", "company", "title", "location", "description", "type", "mode"
    )}
    return hashlib.sha256(json.dumps(content, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def record_json(row: dict[str, Any]) -> dict[str, Any]:
    changed = row["review_status"] == "pending" and row["updated_at"] > row["created_at"]
    return {
        "id": str(row["id"]),
        "source": row["source_name"],
        "external_id": row["source_listing_key"],
        "url": row["url"],
        "raw": row["raw_payload"],
        "status": {"pending": "Pending", "approved": "Linked", "rejected": "Rejected", "draft": "Draft"}[row["review_status"]],
        "classification": "Source listing changed" if changed else "Employer ATS listing",
        "last_seen": row["last_seen_at"].date().isoformat(),
        "warnings": ["Source observation; verify unknown fields against the employer listing before publication."],
        "opportunity_id": str(row["opportunity_id"]) if row.get("opportunity_id") else None,
    }


class Approval(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    company: str = Field(min_length=1, max_length=300)
    location: str = Field(min_length=1, max_length=500)
    application_url: str
    deadline: date | None = None
    compensation: str = "Not disclosed"
    description: str = ""
    job_type: str = "Unknown"
    work_mode: str = "Unknown"


class ManualSubmission(BaseModel):
    url: HttpUrl
    title: str = ""
    company: str = ""
    location: str = ""
    job_type: str = "Unknown"


class OpportunityUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    company: str = Field(min_length=1, max_length=300)
    location: str = Field(min_length=1, max_length=500)
    application_url: HttpUrl
    compensation: str = Field(default="Not disclosed", max_length=300)
    description: str = ""


app = FastAPI(title="LCC Local Opportunity API", version="0.2.0")


@app.get("/api/health")
def health() -> dict[str, Any]:
    with db() as conn:
        latest = conn.execute("SELECT finished_at FROM ingestion_runs WHERE status IN ('succeeded','partial') ORDER BY finished_at DESC LIMIT 1").fetchone()
    return {
        "status": "ok", "configured_boards": len(configured_boards()),
        "storage": "local-postgresql", "last_sync_at": latest["finished_at"].isoformat() if latest and latest["finished_at"] else None,
    }


@app.get("/api/opportunities")
def opportunities() -> dict[str, Any]:
    with db() as conn:
        rows = conn.execute("""
            SELECT o.*, s.name AS source_name, sr.created_at AS source_created_at
            FROM opportunities o
            JOIN source_records sr ON sr.id = o.source_record_id
            JOIN sources s ON s.id = sr.source_id
            WHERE o.publication_status = 'published'
            ORDER BY o.published_at DESC
        """).fetchall()
    return {"opportunities": [{
        "id": str(row["id"]), "title": row["title"], "company": row["company"],
        "logo": row["company"][:1].upper(), "description": row["description"],
        "skills": [], "preferred": [], "degrees": [], "years": [],
        "location": row["location"], "type": row["job_type"], "mode": row["work_mode"],
        "salary": row["compensation"], "deadline": row["application_deadline"].isoformat() if row["application_deadline"] else "",
        "created": row["published_at"].date().isoformat(), "url": row["application_url"],
        "source": row["source_name"], "verified": True, "published": True,
    } for row in rows]}


@app.patch("/api/opportunities/{opportunity_id}")
def update_opportunity(opportunity_id: str, update: OpportunityUpdate) -> dict[str, str]:
    with db() as conn:
        row = conn.execute("""
            UPDATE opportunities SET title=%s, company=%s, location=%s,
                application_url=%s, compensation=%s, description=%s, updated_at=now()
            WHERE id=%s AND publication_status='published' RETURNING id
        """, (update.title.strip(), update.company.strip(), update.location.strip(),
              str(update.application_url), update.compensation.strip(), update.description.strip(),
              opportunity_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Published opportunity not found")
        conn.execute("""
            UPDATE source_records SET title=%s, company=%s, location=%s, url=%s,
                description=%s, updated_at=now()
            WHERE id=(SELECT source_record_id FROM opportunities WHERE id=%s)
        """, (update.title.strip(), update.company.strip(), update.location.strip(),
              str(update.application_url), update.description.strip(), opportunity_id))
    return {"id": str(row["id"]), "status": "updated"}


@app.post("/api/opportunities/{opportunity_id}/archive")
def archive_opportunity(opportunity_id: str) -> dict[str, str]:
    with db() as conn:
        row = conn.execute("""
            UPDATE opportunities SET publication_status='archived', updated_at=now()
            WHERE id=%s AND publication_status='published' RETURNING id
        """, (opportunity_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Published opportunity not found")
    return {"id": str(row["id"]), "status": "archived"}


@app.get("/api/source-records")
def source_records() -> dict[str, Any]:
    with db() as conn:
        rows = conn.execute("""
            SELECT sr.*, s.name AS source_name, o.id AS opportunity_id
            FROM source_records sr
            JOIN sources s ON s.id = sr.source_id
            LEFT JOIN opportunities o ON o.source_record_id = sr.id
            ORDER BY (sr.review_status = 'pending') DESC, sr.last_seen_at DESC
        """).fetchall()
    return {"records": [record_json(row) for row in rows]}


@app.post("/api/source-records/manual")
def manual_source_record(submission: ManualSubmission) -> dict[str, str]:
    url = str(submission.url)
    raw = {
        "company": submission.company.strip(), "title": submission.title.strip(),
        "location": submission.location.strip(), "applicationUrl": url,
        "type": submission.job_type, "mode": "Unknown", "description": "",
    }
    content_fingerprint = fingerprint({
        "url": url, "company": raw["company"], "title": raw["title"],
        "location": raw["location"], "description": "", "type": raw["type"], "mode": "Unknown",
    })
    listing_key = hashlib.sha256(url.encode()).hexdigest()
    with db() as conn:
        source = conn.execute("""
            INSERT INTO sources(provider,name,board_token) VALUES ('manual','Manual Submission','local')
            ON CONFLICT(provider,board_token) DO UPDATE SET name=EXCLUDED.name RETURNING id
        """).fetchone()
        record = conn.execute("""
            INSERT INTO source_records(source_id,source_listing_key,url,title,company,location,description,job_type,work_mode,raw_payload,content_fingerprint)
            VALUES (%s,%s,%s,%s,%s,%s,'',%s,'Unknown',%s,%s)
            ON CONFLICT(source_id,source_listing_key) DO UPDATE SET last_seen_at=now()
            RETURNING id
        """, (source["id"], listing_key, url, raw["title"] or "Untitled submission", raw["company"],
              raw["location"], raw["type"], Jsonb(raw), content_fingerprint)).fetchone()
        conn.execute("""
            INSERT INTO source_record_versions(source_record_id,content_fingerprint,payload)
            VALUES (%s,%s,%s) ON CONFLICT(source_record_id,content_fingerprint) DO NOTHING
        """, (record["id"], content_fingerprint, Jsonb(raw)))
    return {"id": str(record["id"]), "status": "pending"}


@app.post("/api/source-records/sync")
async def sync_source_records() -> dict[str, Any]:
    boards = configured_boards()
    if not boards:
        raise HTTPException(status_code=503, detail="No Greenhouse boards configured. Set GREENHOUSE_ACCESS_CONFIRMED=true and GREENHOUSE_BOARDS=Company:board_token in .env.")
    return await collect_boards(boards, "https://boards-api.greenhouse.io/v1/boards")


async def collect_boards(boards: list[tuple[str, str]], board_root: str) -> dict[str, Any]:
    with db() as conn:
        run = conn.execute("INSERT INTO ingestion_runs(status) VALUES ('running') RETURNING id").fetchone()
        run_id = run["id"]

    collected: list[tuple[str, str, dict[str, Any]]] = []
    failures: list[str] = []
    async with httpx.AsyncClient(timeout=httpx.Timeout(12), follow_redirects=False) as client:
        for company, token in boards:
            try:
                response = await client.get(
                    f"{board_root}/{token}/jobs",
                    params={"content": "true"}, headers={"Accept": "application/json"},
                )
                response.raise_for_status()
                payload = response.json()
                jobs = payload.get("jobs")
                if not isinstance(jobs, list):
                    raise ValueError("unexpected response")
                collected.extend(
                    (company, token, normalized)
                    for job in jobs if isinstance(job, dict)
                    if (normalized := normalize_job(company, job)) is not None
                )
            except (httpx.HTTPError, ValueError) as exc:
                failures.append(f"{company}: {type(exc).__name__}")

    if failures and not collected:
        with db() as conn:
            conn.execute("UPDATE ingestion_runs SET status='failed', failed_boards=%s, finished_at=now() WHERE id=%s", (Jsonb(failures), run_id))
        raise HTTPException(status_code=502, detail="Greenhouse fetch failed: " + "; ".join(failures))

    created = changed = 0
    with db() as conn:
        for company, token, record in collected:
            source = conn.execute("""
                INSERT INTO sources(provider, name, board_token) VALUES ('greenhouse', %s, %s)
                ON CONFLICT(provider, board_token) DO UPDATE SET name=EXCLUDED.name
                RETURNING id
            """, (company, token)).fetchone()
            source_id = source["id"]
            content_fingerprint = fingerprint(record)
            existing = conn.execute("""
                SELECT id, content_fingerprint FROM source_records
                WHERE source_id=%s AND source_listing_key=%s
            """, (source_id, record["external_id"])).fetchone()
            raw = {
                "company": record["company"], "title": record["title"], "location": record["location"],
                "description": record["description"], "applicationUrl": record["url"],
                "type": record["type"], "mode": record["mode"],
            }
            raw_payload = record.get("source_payload") or {}
            archive_root = Path(os.getenv("RAW_ARCHIVE_DIR", "./raw_archive"))
            archive_hash = hashlib.sha256(json.dumps(raw_payload, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
            archive_path = archive_root / token / f"{archive_hash}.json"
            archive_path.parent.mkdir(parents=True, exist_ok=True)
            if not archive_path.exists():
                archive_path.write_text(json.dumps(raw_payload, ensure_ascii=False, indent=2), encoding="utf-8")
            raw["raw_archive_key"] = f"{token}/{archive_hash}.json"
            if existing is None:
                result = conn.execute("""
                    INSERT INTO source_records(source_id, source_listing_key, url, title, company, location, description, job_type, work_mode, raw_payload, content_fingerprint)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id
                """, (source_id, record["external_id"], record["url"], record["title"], company,
                      record["location"], record["description"], record["type"], record["mode"], Jsonb(raw), content_fingerprint)).fetchone()
                source_record_id = result["id"]
                created += 1
            else:
                source_record_id = existing["id"]
                if existing["content_fingerprint"] != content_fingerprint:
                    conn.execute("""
                        UPDATE source_records SET url=%s,title=%s,company=%s,location=%s,description=%s,job_type=%s,work_mode=%s,
                            raw_payload=%s,content_fingerprint=%s,review_status='pending',updated_at=now(),last_seen_at=now()
                        WHERE id=%s
                    """, (record["url"], record["title"], company, record["location"], record["description"],
                          record["type"], record["mode"], Jsonb(raw), content_fingerprint, source_record_id))
                    changed += 1
                else:
                    conn.execute("UPDATE source_records SET last_seen_at=now() WHERE id=%s", (source_record_id,))
            conn.execute("""
                INSERT INTO source_record_versions(source_record_id, content_fingerprint, payload)
                VALUES (%s,%s,%s) ON CONFLICT(source_record_id, content_fingerprint) DO NOTHING
            """, (source_record_id, content_fingerprint, Jsonb(raw)))
        status = "partial" if failures else "succeeded"
        conn.execute("""
            UPDATE ingestion_runs SET status=%s, records_received=%s, records_new=%s, records_changed=%s,
                failed_boards=%s, finished_at=now() WHERE id=%s
        """, (status, len(collected), created, changed, Jsonb(failures), run_id))
    return {"received": len(collected), "new": created, "changed": changed, "failed_boards": failures, "complete": not failures}


@app.post("/api/source-records/{record_id}/approve")
def approve_source_record(record_id: str, approval: Approval) -> dict[str, str]:
    try:
        parsed_url = approval.application_url.strip()
        if not parsed_url.startswith(("https://", "http://")):
            raise ValueError
        with db() as conn:
            row = conn.execute("SELECT * FROM source_records WHERE id=%s FOR UPDATE", (record_id,)).fetchone()
            if row is None:
                raise HTTPException(status_code=404, detail="Source record not found")
            if row["review_status"] not in ("pending", "draft", "approved"):
                raise HTTPException(status_code=409, detail="Rejected source records cannot be published")
            opportunity = conn.execute("""
                INSERT INTO opportunities(source_record_id,title,company,location,description,job_type,work_mode,compensation,application_deadline,application_url)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT(source_record_id) DO UPDATE SET title=EXCLUDED.title,company=EXCLUDED.company,location=EXCLUDED.location,
                    description=EXCLUDED.description,job_type=EXCLUDED.job_type,work_mode=EXCLUDED.work_mode,
                    compensation=EXCLUDED.compensation,application_deadline=EXCLUDED.application_deadline,
                    application_url=EXCLUDED.application_url,publication_status='published',updated_at=now()
                RETURNING id
            """, (row["id"], approval.title, approval.company, approval.location, approval.description,
                  approval.job_type, approval.work_mode, approval.compensation, approval.deadline, parsed_url)).fetchone()
            conn.execute("UPDATE source_records SET review_status='approved', updated_at=now() WHERE id=%s", (row["id"],))
            return {"id": str(opportunity["id"]), "status": "published"}
    except psycopg.Error as exc:
        raise HTTPException(status_code=500, detail="Could not save the approved opportunity") from exc


@app.post("/api/source-records/{record_id}/reject")
def reject_source_record(record_id: str) -> dict[str, str]:
    with db() as conn:
        row = conn.execute("UPDATE source_records SET review_status='rejected',updated_at=now() WHERE id=%s RETURNING id", (record_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Source record not found")
        conn.execute("UPDATE opportunities SET publication_status='archived',updated_at=now() WHERE source_record_id=%s", (row["id"],))
    return {"id": str(row["id"]), "status": "rejected"}


@app.post("/api/source-records/{record_id}/draft")
def draft_source_record(record_id: str) -> dict[str, str]:
    with db() as conn:
        row = conn.execute("UPDATE source_records SET review_status='draft',updated_at=now() WHERE id=%s RETURNING id", (record_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Source record not found")
    return {"id": str(row["id"]), "status": "draft"}
