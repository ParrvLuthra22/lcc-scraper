"""Local fictional board and review API, served with a dedicated PostgreSQL database."""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException

from app import app as portal_api, health, Approval, approve_source_record, collect_boards, db, opportunities, source_records

COMPANY = "LCC Demo Studio"
TOKEN = "lcc-demo"
ROLES = [
    (101, "Data Engineering Intern", "Bengaluru", "Hybrid", "Build and validate a reporting dataset with SQL and Python."),
    (102, "Frontend Engineering Intern", "Pune", "Remote", "Build accessible interfaces with React and TypeScript."),
    (104, "Backend Engineering Intern", "Chennai", "Hybrid", "Build a small API for managing student projects."),
    (105, "Quality Engineering Intern", "Pune", "On-site", "Check release workflows and investigate product issues."),
    (103, "Product Design Intern", "Hyderabad", "On-site", "Prototype and evaluate student-facing workflows."),
]


# Codes are part of the source identity and stay stable when entries are reordered.
TEAMS = [
    (1, "Campus Search", "Bengaluru", "Hybrid"),
    (2, "Course Planner", "Pune", "Remote"),
    (3, "Library Systems", "Chennai", "On-site"),
    (4, "Events Calendar", "Hyderabad", "Hybrid"),
    (5, "Peer Mentoring", "Mumbai", "Remote"),
    (6, "Research Portal", "Delhi", "Hybrid"),
    (7, "Student Housing", "Kochi", "On-site"),
    (8, "Alumni Network", "Jaipur", "Remote"),
    (9, "Learning Analytics", "Ahmedabad", "Hybrid"),
    (10, "Campus Transit", "Kolkata", "On-site"),
]

OPENINGS = [
    (1, "Frontend Engineering Intern", "Implement accessible screens and keyboard navigation"),
    (2, "Backend Engineering Intern", "Build API endpoints and document their responses"),
    (3, "Data Engineering Intern", "Validate incoming data and maintain reporting tables"),
    (4, "Product Design Intern", "Prototype student workflows and run usability sessions"),
    (5, "QA Analyst Intern", "Reproduce issues and verify fixes across devices"),
    (6, "Technical Writing Intern", "Write onboarding guides and maintain feature documentation"),
    (7, "Mobile Development Intern", "Build mobile views and improve offline behavior"),
    (8, "Data Analyst Intern", "Analyze usage patterns and summarize findings"),
    (9, "Product Operations Intern", "Triage feedback and coordinate release checklists"),
    (10, "UX Research Intern", "Interview student users and synthesize research notes"),
]

for team_id, team, city, mode in TEAMS:
    for opening_id, title, task in OPENINGS:
        key = 1000 + 100 * team_id + opening_id
        ROLES.append((key, f"{title} — {team}", city, mode, f"{task} for the {team} team."))


@asynccontextmanager
async def lifespan(app: FastAPI):
    with db() as conn:
        if conn.execute("SELECT current_database() AS name").fetchone()["name"] != "lcc_showcase":
            raise RuntimeError("Showcase requires its dedicated database")
        conn.execute(Path(__file__).with_name("init.sql").read_text())
    yield


app = FastAPI(title="LCC fictional showcase", lifespan=lifespan)


@app.get("/showcase-api/boards/lcc-demo/jobs")
def board():
    return {"jobs": [
        {"id": key, "title": title, "absolute_url": f"https://example.invalid/lcc-demo/{key}",
         "offices": [{"name": city}], "content": f"<p>{mode}. {description}</p>"}
        for key, title, city, mode, description in ROLES
    ]}


@app.post("/showcase-api/sync")
async def sync():
    # Serialize concurrent showcase syncs before the shared collector checks identity.
    with db() as conn:
        acquired = conn.execute("SELECT pg_try_advisory_xact_lock(101) AS ok").fetchone()["ok"]
        if not acquired:
            raise HTTPException(409, "Another showcase sync is running")
        return await collect_boards([(COMPANY, TOKEN)], "http://127.0.0.1:8000/showcase-api/boards")


app.get("/showcase-api/records")(source_records)
app.get("/showcase-api/catalogue")(opportunities)


@app.post("/showcase-api/records/{record_id}/approve")
def approve(record_id: str, approval: Approval):
    return approve_source_record(record_id, approval)

# These routes use the same portal handlers and the showcase database connection.
@app.get("/showcase-api/api/health")
def portal_health():
    return {**health(), "configured_boards": 1}


app.post("/showcase-api/api/source-records/sync")(sync)
app.mount("/showcase-api", portal_api)
