import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Pencil,
  History,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  ExternalLink,
  Filter,
  Globe2,
  LayoutDashboard,
  ListFilter,
  LogOut,
  MapPin,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Upload,
  Users,
  Workflow,
  X,
  Bookmark,
  MoreHorizontal,
} from "lucide-react";
import { demoRepository } from "./lib/repository";
import {
  initialRecords,
  jobs as seedJobs,
  matchJob,
  students as seedStudents,
  sources,
  canonicalUrl,
  sourceSimilarity,
  localDateString,
  type Job,
  type SourceRecord,
  type Student,
  type Status,
} from "./lib/data";
import "./tailwind.css";
import "./style.css";
import "./redesign.css";
import { Button } from "./components/ui/button";
import { runDemoIngestion } from "./lib/ingestion";
const load = demoRepository.read;
const demoApps: Record<string, { status: Status; note: string }> = {
  "job-2": {
    status: "Applied",
    note: "Submitted through company careers page",
  },
  "job-4": { status: "Interview", note: "Round 1 scheduled" },
  "job-7": { status: "Online Assessment", note: "" },
};
function App() {
  const [role, setRole] = useState<"student" | "admin">(
    load("lcc-role", "student"),
  );
  const [demoSession, setDemoSession] = useState(
    load("lcc-demo-session", false),
  );
  const [studentId, setStudentId] = useState(load("lcc-student", "s1"));
  const [students, setStudents] = useState<Student[]>(
    load("lcc-students", seedStudents),
  );
  const [jobs, setJobs] = useState<Job[]>(load("lcc-jobs", seedJobs));
  const [records, setRecords] = useState<SourceRecord[]>(
    load("lcc-records", initialRecords),
  );
  const [saved, setSaved] = useState<string[]>(
    load(
      `lcc-saved-${studentId}`,
      studentId === "s1" ? ["job-1", "job-6"] : [],
    ),
  );
  const [apps, setApps] = useState<
    Record<string, { status: Status; note: string }>
  >(load(`lcc-apps-${studentId}`, studentId === "s1" ? demoApps : {}));
  const [enabled, setEnabled] = useState<string[]>(
    load("lcc-sources", sources.slice(0, 6)),
  );
  const [reported, setReported] = useState<string[]>(load("lcc-reported", []));
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [historyJobId, setHistoryJobId] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<Record<string, Job[]>>(
    load("lcc-revisions", {}),
  );
  const [editForm, setEditForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    url: "",
    description: "",
  });
  const [toast, setToast] = useState("");
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [publicationFilter, setPublicationFilter] = useState(
    "All publication states",
  );
  const [filterType, setFilterType] = useState("All types");
  const [filterLocation, setFilterLocation] = useState("All locations");
  const [filterMode, setFilterMode] = useState("All modes");
  const [filterYear, setFilterYear] = useState("All graduation years");
  const [filterDeadline, setFilterDeadline] = useState("Any deadline");
  const [sort, setSort] = useState("Relevance");
  const [filterEligibility, setFilterEligibility] = useState("All");
  const [ingesting, setIngesting] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [recordForm, setRecordForm] = useState({
    title: "",
    company: "",
    location: "Remote",
    type: "Internship" as Job["type"],
  });
  const student = students.find((s) => s.id === studentId)!;
  const loc = useLocation();
  const nav = useNavigate();
  const path = loc.pathname;
  const catalogView = new URLSearchParams(loc.search).get("view") || "all";
  useEffect(() => {
    const publicPage = path === "/" || path === "/login";
    document.documentElement.classList.toggle("public-page", publicPage);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", publicPage ? "#05070b" : "#ffffff");
    if (publicPage) {
      return;
    }
    if (!demoSession) {
      nav("/", { replace: true });
      return;
    }
    const routeRole = path.startsWith("/admin") ? "admin" : "student";
    if (routeRole !== role) {
      setRole(routeRole);
      localStorage.setItem("lcc-role", JSON.stringify(routeRole));
    }
  }, [path, role, nav, demoSession]);
  const persist = (key: string, val: unknown) =>
    localStorage.setItem("lcc-" + key, JSON.stringify(val));
  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };
  const go = (p: string) => nav(p);
  const setRoleTo = (r: "student" | "admin") => {
    setRole(r);
    persist("role", r);
    nav(r === "student" ? "/student" : "/admin");
  };
  const signIn = (nextRole: "student" | "admin", nextStudentId: string) => {
    setRole(nextRole);
    setStudentId(nextStudentId);
    persist("role", nextRole);
    persist("student", nextStudentId);
    persist("demo-session", true);
    setDemoSession(true);
    if (nextRole === "student") {
      setSaved(
        load(
          `lcc-saved-${nextStudentId}`,
          nextStudentId === "s1" ? ["job-1", "job-6"] : [],
        ),
      );
      setApps(
        load(
          `lcc-apps-${nextStudentId}`,
          nextStudentId === "s1" ? demoApps : {},
        ),
      );
    }
    nav(nextRole === "student" ? "/student" : "/admin");
  };
  const signOut = () => {
    localStorage.removeItem("lcc-demo-session");
    setDemoSession(false);
    nav("/");
  };
  const updateStudent = (s: Student) => {
    const next = students.map((x) => (x.id === s.id ? s : x));
    setStudents(next);
    persist("students", next);
  };
  const enriched = useMemo(
    () =>
      jobs
        .filter((j) => j.published)
        .map((job) => ({ job, ...matchJob(job, student) })),
    [jobs, student],
  );
  const nextDeadline = [...enriched].sort((a, b) =>
    a.job.deadline.localeCompare(b.job.deadline),
  )[0]?.job.deadline;
  const upcomingDeadlines = [...enriched]
    .filter((x) => new Date(x.job.deadline).getTime() >= Date.now())
    .sort((a, b) => a.job.deadline.localeCompare(b.job.deadline))
    .slice(0, 4);
  const sorted = [...enriched].sort((a, b) =>
    a.eligibility === "Eligible"
      ? b.eligibility === "Eligible"
        ? b.score - a.score
        : -1
      : b.eligibility === "Eligible"
        ? 1
        : b.score - a.score,
  );
  function toggleSave(id: string) {
    const n = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(n);
    persist(`saved-${studentId}`, n);
    notify(n.includes(id) ? "Opportunity saved" : "Removed from saved");
  }
  function status(id: string, s: Status) {
    const n = { ...apps, [id]: { status: s, note: apps[id]?.note || "" } };
    setApps(n);
    persist(`apps-${studentId}`, n);
    notify("Application status updated");
  }
  function addNote(id: string, note: string) {
    const n = {
      ...apps,
      [id]: { status: apps[id]?.status || "Applied", note },
    };
    setApps(n);
    persist(`apps-${studentId}`, n);
  }
  function approveRecord(
    id: string,
    normalized?: Record<string, string>,
    linkToId?: string,
  ) {
    const rec = records.find((r) => r.id === id);
    if (!rec) return;
    const raw = { ...rec.raw, ...normalized };
    let jobId = linkToId || rec.opportunityId;
    let nJobs = jobs;
    if (!jobId) {
      const clone = jobs.find(
        (j) =>
          canonicalUrl(j.url) === canonicalUrl(raw.applicationUrl || rec.url) ||
          (j.company.toLowerCase() === raw.company?.toLowerCase() &&
            j.title.toLowerCase() === raw.title?.toLowerCase()),
      );
      if (clone) jobId = clone.id;
      else {
        const base = jobs.find((j) =>
          j.title.toLowerCase().includes("backend"),
        )!;
        const newJob: Job = {
          ...base,
          id: `job-${Date.now()}`,
          title: raw.title || "New opportunity",
          company: raw.company || "Unknown company",
          location: raw.location || "Remote",
          url: raw.applicationUrl || rec.url,
          deadline: raw.deadline || base.deadline,
          created: localDateString(),
          published: true,
          verified: true,
          lastVerified: localDateString(),
          source: rec.source,
          description: `${raw.title || "Opportunity"} at ${raw.company || "an employer"}. Review the original listing for full details.`,
          skills: base.skills,
        };
        nJobs = [newJob, ...jobs];
        jobId = newJob.id;
        setJobs(nJobs);
        persist("jobs", nJobs);
      }
    }
    const nr = records.map((r) =>
      r.id === id
        ? { ...r, status: "Linked" as const, opportunityId: jobId }
        : r,
    );
    setRecords(nr);
    persist("records", nr);
    setReviewId(null);
    notify("Approved and published to the student catalogue");
  }
  function rejectRecord(id: string) {
    const n = records.map((r) =>
      r.id === id ? { ...r, status: "Rejected" as const } : r,
    );
    setRecords(n);
    persist("records", n);
    setReviewId(null);
    notify("Source record rejected");
  }
  function ingest() {
    setIngesting(true);
    setTimeout(() => {
      const result = runDemoIngestion(
        records,
        jobs,
        enabled,
        localDateString(),
      );
      setRecords(result.records);
      persist("records", result.records);
      setIngesting(false);
      notify(
        `Demo ingestion: ${result.received} received, ${result.queued} queued, ${result.linked} exact links, ${result.potentialDuplicates} possible duplicates, ${result.invalid} invalid, ${result.unchanged} unchanged`,
      );
    }, 900);
  }
  function importOpportunityUrl() {
    let url: URL;
    try {
      url = new URL(importUrl.trim());
      if (!["http:", "https:"].includes(url.protocol))
        throw new Error("Unsupported protocol");
    } catch {
      notify("Enter a valid http or https job listing URL");
      return;
    }
    const existing = records.some(
      (r) =>
        r.source === "Admin URL Import" &&
        canonicalUrl(r.url) === canonicalUrl(url.toString()),
    );
    if (existing) {
      notify("This canonical URL is already in the source records");
      return;
    }
    const company = url.hostname
      .replace(/^www\./, "")
      .split(".")[0]
      .replace(/[-_]/g, " ");
    const record: SourceRecord = {
      id: `url-${Date.now()}`,
      source: "Admin URL Import",
      externalId: `url-${Date.now()}`,
      url: url.toString(),
      canonicalUrl: canonicalUrl(url.toString()),
      raw: { company, title: "", location: "", applicationUrl: url.toString() },
      status: "Pending",
      classification: "New URL submission",
      lastSeen: localDateString(),
      warnings: [
        "URL import is simulated. Review and complete the extracted opportunity fields before publication.",
      ],
    };
    const next = [record, ...records];
    setRecords(next);
    persist("records", next);
    setShowImport(false);
    setImportUrl("");
    setReviewId(record.id);
    go("/admin/review");
    notify("URL added to the review queue");
  }
  function addOpportunity() {
    if (!recordForm.title.trim() || !recordForm.company.trim()) {
      notify("Add a role title and company to continue");
      return;
    }
    const j: Job = {
      ...seedJobs[0],
      id: `job-${Date.now()}`,
      title: recordForm.title,
      company: recordForm.company,
      location: recordForm.location,
      type: recordForm.type,
      url: `https://careers.${recordForm.company.toLowerCase().replace(/\W/g, "")}.com/jobs/new`,
      source: "Manual Submission",
      created: localDateString(),
      verified: false,
      lastVerified: undefined,
      published: false,
      description: `${recordForm.title} opportunity at ${recordForm.company}. Add full role details before publishing.`,
    };
    const n = [j, ...jobs];
    setJobs(n);
    persist("jobs", n);
    setShowAdd(false);
    setRecordForm({
      title: "",
      company: "",
      location: "Remote",
      type: "Internship",
    });
    go("/admin/opportunities");
    notify("Draft opportunity created");
  }
  const review = records.find((x) => x.id === reviewId);
  if (path === "/") return <LandingPage />;
  if (path === "/login") {
    return <DemoLogin students={students} onSignIn={signIn} />;
  }
  return (
    <div className={`app min-h-screen ${role === "admin" ? "admin-shell" : "student-shell"}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">L</div>
          <div>
            <strong>LCC</strong>
            <span>CAREER COUNCIL</span>
          </div>
        </div>
        <div className="side-section">
          <small>WORKSPACE</small>
          {role === "student" ? (
            <>
              <button
                className={path === "/student" ? "selected" : ""}
                onClick={() => go("/student")}
              >
                <LayoutDashboard />
                Overview
              </button>
              <button
                className={path === "/opportunities" ? "selected" : ""}
                onClick={() => go("/opportunities")}
              >
                <BriefcaseBusiness />
                Opportunities<span className="nav-count">20</span>
              </button>
              <button
                className={path === "/saved" ? "selected" : ""}
                onClick={() => go("/saved")}
              >
                <Bookmark />
                Saved<span className="nav-count">{saved.length}</span>
              </button>
              <button
                className={path === "/applications" ? "selected" : ""}
                onClick={() => go("/applications")}
              >
                <Activity />
                Applications
                <span className="nav-count">{Object.keys(apps).length}</span>
              </button>
            </>
          ) : (
            <>
              <button
                className={path === "/admin" ? "selected" : ""}
                onClick={() => go("/admin")}
              >
                <LayoutDashboard />
                Overview
              </button>
              <button
                className={path === "/admin/review" ? "selected" : ""}
                onClick={() => go("/admin/review")}
              >
                <ShieldCheck />
                Review queue
                <span className="nav-count amber">
                  {records.filter((r) => r.status === "Pending").length}
                </span>
              </button>
              <button
                className={path === "/admin/opportunities" ? "selected" : ""}
                onClick={() => go("/admin/opportunities")}
              >
                <BriefcaseBusiness />
                Opportunities
              </button>
              <button
                className={path === "/admin/sources" ? "selected" : ""}
                onClick={() => go("/admin/sources")}
              >
                <Workflow />
                Sources
              </button>
            </>
          )}
        </div>
        <div className="side-bottom">
          <div className="privacy">
            <ShieldCheck />
            <div>
              <strong>Prototype data</strong>
              <span>Changes are stored in this browser only.</span>
            </div>
          </div>
          <button
            onClick={() =>
              go(role === "student" ? "/profile" : "/admin/sources")
            }
          >
            <Settings />
            Settings
          </button>
          <div className="user-card">
            <div className="avatar">
              {role === "student"
                ? student.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                : "LC"}
            </div>
            <div className="user-meta">
              <strong>{role === "student" ? student.name : "LCC Admin"}</strong>
              <span>
                {role === "student" ? "Student account" : "Administrator"}
              </span>
            </div>
            <button className="icon-button" aria-label="Account options">
              <MoreHorizontal />
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            {role === "admin" ? "Admin workspace" : "Student workspace"}
            <ChevronRight />
            {path === "/student"
              ? "Overview"
              : path === "/opportunities"
                ? "Opportunities"
                : path === "/saved"
                  ? "Saved"
                  : path === "/applications"
                    ? "Applications"
                    : path === "/profile"
                      ? "My profile"
                      : path === "/admin"
                        ? "Overview"
                        : path === "/admin/review"
                          ? "Review queue"
                          : path === "/admin/opportunities"
                            ? "Opportunities"
                            : "Sources"}
          </div>
          <div className="top-actions">
            <div className="live">
              <i /> Prototype data
            </div>
            <div className="role-control">
              <span>View as</span>
              <select
                value={role}
                onChange={(e) =>
                  setRoleTo(e.target.value as "student" | "admin")
                }
              >
                <option value="student">Student</option>
                <option value="admin">LCC Admin</option>
              </select>
              <ChevronDown />
            </div>
            <button className="sign-out" onClick={signOut}>
              <LogOut aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </header>
        <div className="content">
          {role === "student" && path === "/student" && (
            <div className="student-dashboard-layout">
              <div className="student-primary">
              <div className="welcome-row">
                <div>
                  <h1>
                    {sorted.filter((x) => x.eligibility === "Eligible").length} roles match your profile
                  </h1>
                  <p className="subhead">
                    Ranked by your skills, interests and eligibility.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  className="button secondary"
                  onClick={() => go("/profile")}
                >
                  <SlidersHorizontal />
                  Edit profile
                </Button>
              </div>
              <div className="profile-strip">
                <div className="profile-progress">
                  <div className="profile-progress-label">
                    <strong>Profile completeness</strong>
                    <span>{Math.min(100, 45 + student.skills.length * 6)}%</span>
                  </div>
                  <div
                    className="profile-progress-track"
                    role="progressbar"
                    aria-label="Profile completeness"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(100, 45 + student.skills.length * 6)}
                  >
                    <i
                      style={{
                        width: `${Math.min(100, 45 + student.skills.length * 6)}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <span>
                    Add your interests and preferred locations to refine the feed.
                  </span>
                </div>
                <button onClick={() => go("/profile")}>
                  Complete profile <ArrowRight />
                </button>
              </div>
              <div className="stats-row">
                <div className="stat">
                  <span>Recommended for you</span>
                  <strong>
                    {sorted.filter((x) => x.eligibility === "Eligible").length}
                  </strong>
                  <small>
                    <Sparkles /> Ranked to your profile
                  </small>
                </div>
                <div className="stat">
                  <span>Saved opportunities</span>
                  <strong>{saved.length}</strong>
                  <small>
                    <Bookmark /> Keep a shortlist
                  </small>
                </div>
                <div className="stat">
                  <span>Active applications</span>
                  <strong>
                    {
                      Object.values(apps).filter((a) =>
                        ["Applied", "Online Assessment", "Interview"].includes(
                          a.status,
                        ),
                      ).length
                    }
                  </strong>
                  <small>
                    <Activity /> Across your pipeline
                  </small>
                </div>
                <div className="stat date-stat">
                  <span>Next deadline</span>
                  <strong>
                    {nextDeadline
                      ? new Date(nextDeadline).toLocaleDateString(
                          "en-IN",
                          { day: "numeric", month: "short" },
                        )
                      : "N/A"}
                  </strong>
                  <small>
                    <Clock3 /> Don’t miss your window
                  </small>
                </div>
              </div>
              <section className="section-block">
                <div className="section-heading">
                  <div>
                    <div className="section-title">
                      <h2>Recommended for you</h2>
                      <span className="count-pill">{sorted.length}</span>
                    </div>
                    <p>
                      Ranked by your skills, interests, location and
                      eligibility.
                    </p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => go("/opportunities")}
                  >
                    Browse all opportunities <ArrowRight />
                  </button>
                </div>
                <div className="job-list">
                  {sorted.slice(0, 5).map((item) => (
                    <JobRow
                      key={item.job.id}
                      item={item}
                      saved={saved.includes(item.job.id)}
                      onSave={() => toggleSave(item.job.id)}
                      onOpen={() => go(`/opportunities/${item.job.id}`)}
                    />
                  ))}
                </div>
              </section>
              <div className="lower-grid">
                <section className="section-block">
                  <div className="section-heading">
                    <div>
                      <h2>Closing soon</h2>
                      <p>Deadlines coming up in the next 21 days.</p>
                    </div>
                    <button
                      className="icon-button"
                      onClick={() => go("/opportunities")}
                    >
                      <ArrowRight />
                    </button>
                  </div>
                  {[...sorted]
                    .filter(
                      (x) =>
                        +new Date(x.job.deadline) - +new Date() < 21 * 86400000,
                    )
                    .slice(0, 3)
                    .map((x) => (
                      <CompactJob
                        key={x.job.id}
                        job={x.job}
                        onClick={() => go(`/opportunities/${x.job.id}`)}
                      />
                    ))}
                </section>
                <section className="section-block activity-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Application activity</h2>
                      <p>Your latest progress.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("/applications")}
                    >
                      View tracker <ArrowRight />
                    </button>
                  </div>
                  {Object.entries(apps)
                    .slice(0, 3)
                    .map(([id, a]) => {
                      const j = jobs.find((x) => x.id === id);
                      return j ? (
                        <div className="activity-row" key={id}>
                          <div className="company-mark small">{j.logo}</div>
                          <div className="activity-info">
                            <strong>{j.title}</strong>
                            <span>{j.company}</span>
                          </div>
                          <StatusTag status={a.status} />
                        </div>
                      ) : null;
                    })}
                  {!Object.keys(apps).length && (
                    <Empty text="Your application activity will appear here." />
                  )}
                </section>
              </div>
              </div>
              <aside className="student-rail" aria-label="Upcoming opportunities">
                <section className="rail-card deadline-card">
                  <div className="rail-card-heading">
                    <div>
                      <span className="rail-eyebrow">DEADLINE WATCH</span>
                      <h2>Closing next</h2>
                    </div>
                    <Clock3 aria-hidden="true" />
                  </div>
                  {upcomingDeadlines.length ? (
                    <div className="rail-deadlines">
                      {upcomingDeadlines.map(({ job }) => (
                        <button
                          className="rail-deadline"
                          key={job.id}
                          onClick={() => go(`/opportunities/${job.id}`)}
                        >
                          <span className="rail-date">
                            <strong>
                              {new Date(job.deadline).toLocaleDateString("en-IN", { day: "2-digit" })}
                            </strong>
                            <small>
                              {new Date(job.deadline).toLocaleDateString("en-IN", { month: "short" }).toUpperCase()}
                            </small>
                          </span>
                          <span className="rail-deadline-copy">
                            <strong>{job.title}</strong>
                            <small>{job.company}</small>
                          </span>
                          <ChevronRight aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Empty text="No upcoming deadlines in your matched roles." />
                  )}
                  <button className="rail-link" onClick={() => go("/opportunities?view=closing")}>
                    View all opportunities <ArrowRight />
                  </button>
                </section>
                <section className="rail-card application-rail-card">
                  <span className="rail-eyebrow">APPLICATIONS</span>
                  <h2>Keep your search moving</h2>
                  <p>
                    {Object.keys(apps).length
                      ? `${Object.keys(apps).length} role${Object.keys(apps).length === 1 ? "" : "s"} in your tracker.`
                      : "Track each role after you apply."}
                  </p>
                  <button className="rail-primary" onClick={() => go("/applications")}>
                    Open application tracker <ArrowRight />
                  </button>
                </section>
              </aside>
            </div>
          )}
          {role === "student" && path === "/profile" && (
            <Profile
              student={student}
              students={students}
              onSelect={(id) => {
                setStudentId(id);
                setSaved(
                  load(
                    `lcc-saved-${id}`,
                    id === "s1" ? ["job-1", "job-6"] : [],
                  ),
                );
                setApps(load(`lcc-apps-${id}`, id === "s1" ? demoApps : {}));
                persist("student", id);
              }}
              onSave={(s) => {
                updateStudent(s);
                notify("Profile updated. Recommendations refreshed.");
              }}
            />
          )}
          {role === "student" &&
            (path === "/opportunities" ||
              path.startsWith("/opportunities/")) && (
              <>
                {path === "/opportunities" ? (
                  <>
                    <div className="page-head">
                      <div>
                        <h1>Find your next opportunity</h1>
                        <p className="subhead">
                          Search and compare roles by skill, location, work mode and eligibility.
                        </p>
                      </div>
                      <button
                        className="button secondary"
                        onClick={() => go("/profile")}
                      >
                        <SlidersHorizontal />
                        Your preferences
                      </button>
                    </div>
                    <div className="catalog-controls">
                      <div className="searchbox">
                        <Search />
                        <input
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Search roles, companies, skills…"
                        />
                      </div>
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                      >
                        <option>All types</option>
                        <option>Internship</option>
                        <option>Full-time</option>
                      </select>
                      <select
                        value={filterEligibility}
                        onChange={(e) => setFilterEligibility(e.target.value)}
                      >
                        <option>All eligibility</option>
                        <option>Eligible</option>
                        <option>Eligibility unclear</option>
                        <option>Not eligible</option>
                      </select>
                      <select
                        value={filterLocation}
                        onChange={(e) => setFilterLocation(e.target.value)}
                      >
                        <option>All locations</option>
                        {Array.from(new Set(jobs.map((j) => j.location))).map(
                          (x) => (
                            <option key={x}>{x}</option>
                          ),
                        )}
                      </select>
                      <select
                        value={filterMode}
                        onChange={(e) => setFilterMode(e.target.value)}
                      >
                        <option>All modes</option>
                        <option>Remote</option>
                        <option>Hybrid</option>
                        <option>On-site</option>
                      </select>
                      <select
                        value={filterYear}
                        onChange={(e) => setFilterYear(e.target.value)}
                      >
                        <option>All graduation years</option>
                        {[2026, 2027, 2028, 2029].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                      <select
                        value={filterDeadline}
                        onChange={(e) => setFilterDeadline(e.target.value)}
                      >
                        <option>Any deadline</option>
                        <option>Next 7 days</option>
                        <option>Next 30 days</option>
                      </select>
                      <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                      >
                        <option>Relevance</option>
                        <option>Newest</option>
                        <option>Deadline</option>
                      </select>
                      <button className="filter-button">
                        <Filter /> Filters
                      </button>
                    </div>
                    <div className="catalog-tabs">
                      <button
                        className={catalogView === "all" ? "active" : ""}
                        onClick={() => go("/opportunities")}
                      >
                        All opportunities{" "}
                        <span>{jobs.filter((j) => j.published).length}</span>
                      </button>
                      <button onClick={() => go("/saved")}>
                        Saved <span>{saved.length}</span>
                      </button>
                      <button
                        className={catalogView === "recent" ? "active" : ""}
                        onClick={() => go("/opportunities?view=recent")}
                      >
                        Recently added
                      </button>
                      <button
                        className={catalogView === "closing" ? "active" : ""}
                        onClick={() => go("/opportunities?view=closing")}
                      >
                        Closing soon
                      </button>
                    </div>
                    <div className="catalog-layout">
                      <div className="catalog-list">
                        {sorted
                          .filter(
                            (x) =>
                              (filterType === "All types" ||
                                x.job.type === filterType) &&
                              (filterEligibility === "All eligibility" ||
                                x.eligibility === filterEligibility) &&
                              (filterLocation === "All locations" ||
                                x.job.location === filterLocation) &&
                              (filterMode === "All modes" ||
                                x.job.mode === filterMode) &&
                              (filterYear === "All graduation years" ||
                                x.job.years.includes(+filterYear)) &&
                              (filterDeadline === "Any deadline" ||
                                +new Date(x.job.deadline) - Date.now() <
                                  (filterDeadline === "Next 7 days" ? 7 : 30) *
                                    86400000) &&
                              (!query ||
                                `${x.job.title} ${x.job.company} ${x.job.skills.join(" ")}`
                                  .toLowerCase()
                                  .includes(query.toLowerCase())) &&
                              (catalogView !== "recent" ||
                                +new Date(x.job.created) >=
                                  +new Date(Date.now() - 7 * 86400000)) &&
                              (catalogView !== "closing" ||
                                +new Date(x.job.deadline) - Date.now() <
                                  21 * 86400000),
                          )
                          .sort((a, b) =>
                            sort === "Newest"
                              ? b.job.created.localeCompare(a.job.created)
                              : sort === "Deadline"
                                ? a.job.deadline.localeCompare(b.job.deadline)
                                : b.score - a.score,
                          )
                          .map((x) => (
                            <JobRow
                              key={x.job.id}
                              item={x}
                              saved={saved.includes(x.job.id)}
                              onSave={() => toggleSave(x.job.id)}
                              onOpen={() => go(`/opportunities/${x.job.id}`)}
                            />
                          ))}
                      </div>
                      <aside className="side-note">
                        <div className="note-icon">
                          <Sparkles />
                        </div>
                        <h3>How matching works</h3>
                        <p>
                          We rank opportunities using your skills, role
                          interests, location and job type preferences.
                        </p>
                        <div className="match-legend">
                          <div>
                            <i className="green" />
                            Eligible
                          </div>
                          <div>
                            <i className="yellow" />
                            Eligibility unclear
                          </div>
                          <div>
                            <i className="red" />
                            Not eligible
                          </div>
                        </div>
                        <button onClick={() => go("/profile")}>
                          Update my profile <ArrowRight />
                        </button>
                      </aside>
                    </div>
                  </>
                ) : (
                  <OpportunityDetail
                    id={path.split("/").pop() || ""}
                    jobs={jobs}
                    student={student}
                    saved={saved}
                    reported={reported}
                    onReport={(id) => {
                      const job = jobs.find((x) => x.id === id);
                      const n = [...new Set([...reported, id])];
                      setReported(n);
                      persist("reported", n);
                      if (
                        job &&
                        !records.some(
                          (r) => r.externalId === `report-${id}-${studentId}`,
                        )
                      ) {
                        const sourceRecord: SourceRecord = {
                          id: `report-${id}-${studentId}`,
                          source: "Manual Submission",
                          externalId: `report-${id}-${studentId}`,
                          url: job.url,
                          raw: {
                            title: job.title,
                            company: job.company,
                            location: job.location,
                          },
                          status: "Pending",
                          classification: "Student report",
                          lastSeen: localDateString(),
                          warnings: [
                            "Student reported this listing as incorrect or expired.",
                          ],
                        };
                        const nr = [sourceRecord, ...records];
                        setRecords(nr);
                        persist("records", nr);
                      }
                      notify("Report sent to the LCC review team");
                    }}
                    onSave={toggleSave}
                    application={apps[path.split("/").pop() || ""]}
                    onApply={(id) => {
                      status(id, "Applied");
                      window.open(
                        jobs.find((j) => j.id === id)?.url,
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    onBack={() => go("/opportunities")}
                  />
                )}
              </>
            )}
          {role === "student" && path === "/saved" && (
            <>
              <div className="page-head">
                <div>
                  <h1>Saved opportunities</h1>
                  <p className="subhead">
                    A focused list of roles you want to revisit.
                  </p>
                </div>
              </div>
              {saved.length ? (
                <div className="job-list">
                  {saved.map((id) => {
                    const job = jobs.find((j) => j.id === id);
                    return job ? (
                      <JobRow
                        key={id}
                        item={{ job, ...matchJob(job, student) }}
                        saved
                        onSave={() => toggleSave(id)}
                        onOpen={() => go(`/opportunities/${id}`)}
                      />
                    ) : null;
                  })}
                </div>
              ) : (
                <Empty text="No saved opportunities yet. Browse the catalogue and bookmark roles you like." />
              )}
            </>
          )}
          {role === "student" && path === "/applications" && (
            <Applications
              jobs={jobs}
              apps={apps}
              onStatus={status}
              onNote={addNote}
            />
          )}
          {role === "admin" && path === "/admin" && (
            <>
              <div className="welcome-row">
                <div>
                  <h1>Opportunity operations</h1>
                  <p className="subhead">
                    Review incoming listings and keep the student catalogue accurate.
                  </p>
                </div>
                <button
                  className="button primary"
                  onClick={ingest}
                  disabled={ingesting}
                >
                  {ingesting ? <span className="spinner" /> : <Activity />}
                  {ingesting ? "Running ingestion…" : "Run demo ingestion"}
                </button>
              </div>
              <div className="admin-kpis">
                <Kpi
                  title="Published opportunities"
                  value={jobs.filter((j) => j.published).length.toString()}
                  delta="Visible in the student catalogue"
                  icon={<BriefcaseBusiness />}
                />
                <Kpi
                  title="Pending reviews"
                  value={records
                    .filter((r) => r.status === "Pending")
                    .length.toString()}
                  delta="Source records awaiting review"
                  icon={<ShieldCheck />}
                  warning
                />
                <Kpi
                  title="Incoming source records"
                  value={records.length.toString()}
                  delta={`Across ${new Set(records.map((r) => r.source)).size} sources`}
                  icon={<Upload />}
                />
                <Kpi
                  title="Potential duplicates"
                  value={records
                    .filter((r) =>
                      r.classification.toLowerCase().includes("duplicate"),
                    )
                    .length.toString()}
                  delta="Flagged records to investigate"
                  icon={<AlertTriangle />}
                />
                <Kpi
                  title="Expiring in 7 days"
                  value={jobs
                    .filter(
                      (j) =>
                        j.published &&
                        new Date(j.deadline).getTime() - Date.now() <
                          7 * 86400000 &&
                        new Date(j.deadline).getTime() >= Date.now(),
                    )
                    .length.toString()}
                  delta="Published roles due within 7 days"
                  icon={<Clock3 />}
                  warning
                />
                <Kpi
                  title="Active sources"
                  value={enabled.length.toString()}
                  delta={`Of ${sources.length} registered providers`}
                  icon={<Workflow />}
                />
              </div>
              <div className="admin-grid">
                <section className="panel">
                  <div className="panel-head">
                    <div>
                      <h2>Review queue</h2>
                      <p>
                        Incoming records need human validation before they reach
                        students.
                      </p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("/admin/review")}
                    >
                      View queue <ArrowRight />
                    </button>
                  </div>
                  {records
                    .filter((r) => r.status === "Pending")
                    .slice(0, 4)
                    .map((r) => (
                      <div className="queue-row" key={r.id}>
                        <div className="source-icon">
                          {r.source.slice(0, 1)}
                        </div>
                        <div className="queue-main">
                          <strong>
                            {r.raw.title || "Untitled source record"}
                          </strong>
                          <span>
                            {r.raw.company || r.source} · {r.source}
                          </span>
                        </div>
                        <span
                          className={`classification ${r.classification.toLowerCase().includes("duplicate") ? "warn" : r.classification.toLowerCase().includes("invalid") ? "danger" : ""}`}
                        >
                          {r.classification}
                        </span>
                        <button
                          className="icon-button"
                          onClick={() => {
                            setReviewId(r.id);
                            go("/admin/review");
                          }}
                        >
                          <ChevronRight />
                        </button>
                      </div>
                    ))}
                  {records.filter((r) => r.status === "Pending").length ===
                    0 && (
                    <Empty text="All source records have been reviewed." />
                  )}
                </section>
                <section className="panel source-summary">
                  <div className="panel-head">
                    <div>
                      <h2>Source health</h2>
                      <p>Simulated connectors and recent activity.</p>
                    </div>
                    <button
                      className="icon-button"
                      onClick={() => go("/admin/sources")}
                    >
                      <ArrowRight />
                    </button>
                  </div>
                  {sources.slice(0, 5).map((s, i) => (
                    <div className="source-health" key={s}>
                      <div className="source-logo">{s[0]}</div>
                      <div>
                        <strong>{s}</strong>
                        <span>{[8, 4, 3, 2, 0][i]} records received</span>
                      </div>
                      <span
                        className={`health-dot ${enabled.includes(s) ? "ok" : "off"}`}
                      />
                    </div>
                  ))}
                </section>
              </div>
              <section className="panel ingestion-panel">
                <div className="panel-head">
                  <div>
                    <h2>Recent ingestion activity</h2>
                    <p>
                      Fixture only. Runs are idempotent by source and listing
                      identity; no provider is contacted.
                    </p>
                  </div>
                </div>
                <div className="ingestion-event">
                  <div className="event-mark">
                    <Check />
                  </div>
                  <div>
                    <strong>Local fixture pipeline</strong>
                    <span>
                      {records.length} source observations are stored locally; new
                      and changed listings require admin review.
                    </span>
                  </div>
                  <span className="success-label">Demo data</span>
                </div>
              </section>
            </>
          )}
          {role === "admin" && path === "/admin/review" && (
            <>
              <div className="page-head">
                <div>
                  <h1>Review queue</h1>
                  <p className="subhead">
                    Validate incoming records before publishing them to
                    students.
                  </p>
                </div>
                <div className="head-count">
                  <strong>
                    {records.filter((r) => r.status === "Pending").length}
                  </strong>
                  <span>records pending</span>
                </div>
              </div>
              <div className="review-layout">
                <div className="review-list">
                  {records
                    .filter((r) => r.status === "Pending")
                    .map((r) => (
                      <button
                        key={r.id}
                        className={`review-item ${reviewId === r.id ? "active" : ""}`}
                        onClick={() => setReviewId(r.id)}
                      >
                        <div className="review-item-top">
                          <span className="source-chip">{r.source}</span>
                          <span
                            className={`classification ${r.classification.toLowerCase().includes("duplicate") ? "warn" : r.classification.toLowerCase().includes("invalid") ? "danger" : ""}`}
                          >
                            {r.classification}
                          </span>
                        </div>
                        <strong>
                          {r.raw.title || "Untitled source record"}
                        </strong>
                        <span>
                          {r.raw.company || "Unknown company"} · Seen{" "}
                          {r.lastSeen === localDateString()
                            ? "today"
                            : r.lastSeen}
                        </span>
                      </button>
                    ))}
                  {records.filter((r) => r.status === "Pending").length ===
                    0 && <Empty text="The review queue is clear." />}
                </div>
                <div className="review-detail">
                  {review || records.find((r) => r.status === "Pending") ? (
                    <ReviewDetail
                      key={
                        (review || records.find((r) => r.status === "Pending"))!
                          .id
                      }
                      record={
                        review || records.find((r) => r.status === "Pending")!
                      }
                      opportunities={jobs}
                      onApprove={(id, normalized, linkToId) =>
                        approveRecord(id, normalized, linkToId)
                      }
                      onReject={rejectRecord}
                      onDraft={(id) => {
                        const n = records.map((r) =>
                          r.id === id ? { ...r, status: "Draft" as const } : r,
                        );
                        setRecords(n);
                        persist("records", n);
                        notify("Saved as draft");
                      }}
                    />
                  ) : (
                    <Empty text="Select a source record to inspect." />
                  )}
                </div>
              </div>
            </>
          )}
          {role === "admin" && path === "/admin/opportunities" && (
            <>
              <div className="page-head">
                <div>
                  <h1>Opportunity management</h1>
                  <p className="subhead">
                    Edit publication status and review canonical listings.
                  </p>
                </div>
                <div className="head-buttons">
                  <button
                    className="button secondary"
                    onClick={() => setShowImport(true)}
                  >
                    <Upload />
                    Import URL
                  </button>
                  <button
                    className="button primary"
                    onClick={() => setShowAdd(true)}
                  >
                    <Plus />
                    Add opportunity
                  </button>
                </div>
              </div>
              <div className="catalog-controls">
                <div className="searchbox">
                  <Search />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search title or company…"
                  />
                </div>
                <select
                  value={publicationFilter}
                  onChange={(e) => setPublicationFilter(e.target.value)}
                >
                  <option>All publication states</option>
                  <option>Published</option>
                  <option>Draft</option>
                </select>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>OPPORTUNITY</th>
                      <th>SOURCE</th>
                      <th>VERIFICATION</th>
                      <th>LAST VERIFIED</th>
                      <th>PUBLICATION</th>
                      <th>DEADLINE</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs
                      .filter(
                        (j) =>
                          `${j.title} ${j.company}`
                            .toLowerCase()
                            .includes(query.toLowerCase()) &&
                          (publicationFilter === "All publication states" ||
                            (publicationFilter === "Published"
                              ? j.published
                              : !j.published)),
                      )
                      .map((j) => (
                        <tr key={j.id}>
                          <td>
                            <div className="table-title">
                              <div className="company-mark small">{j.logo}</div>
                              <div>
                                <strong>{j.title}</strong>
                                <span>
                                  {j.company} · {j.location}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>{j.source}</td>
                          <td>
                            <button
                              className={
                                j.verified
                                  ? "verify-toggle verified"
                                  : "verify-toggle unverified"
                              }
                              onClick={() => {
                                const n = jobs.map((x) =>
                                  x.id === j.id
                                    ? {
                                        ...x,
                                        verified: !x.verified,
                                        lastVerified: !x.verified
                                          ? localDateString()
                                          : undefined,
                                        published: x.verified
                                          ? false
                                          : x.published,
                                      }
                                    : x,
                                );
                                setJobs(n);
                                persist("jobs", n);
                                notify(
                                  j.verified
                                    ? "Verification removed; listing moved to draft"
                                    : "Opportunity verified",
                                );
                              }}
                            >
                              {j.verified ? "Verified" : "Needs verification"}
                            </button>
                          </td>
                          <td>
                            {j.verified && j.lastVerified
                              ? new Date(j.lastVerified).toLocaleDateString(
                                  "en-IN",
                                  { day: "numeric", month: "short" },
                                )
                              : "N/A"}
                          </td>
                          <td>
                            <button
                              className={`publish-toggle ${j.published ? "on" : ""}`}
                              disabled={!j.verified}
                              onClick={() => {
                                if (!j.verified) {
                                  notify(
                                    "Verify this listing before publishing",
                                  );
                                  return;
                                }
                                const n = jobs.map((x) =>
                                  x.id === j.id
                                    ? { ...x, published: !x.published }
                                    : x,
                                );
                                setJobs(n);
                                persist("jobs", n);
                              }}
                            >
                              {j.published ? "Published" : "Draft"}
                            </button>
                          </td>
                          <td>
                            {new Date(j.deadline).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                className="icon-button"
                                title="Edit opportunity"
                                onClick={() => {
                                  setEditingJob(j);
                                  setEditForm({
                                    title: j.title,
                                    company: j.company,
                                    location: j.location,
                                    salary: j.salary,
                                    url: j.url,
                                    description: j.description,
                                  });
                                }}
                              >
                                <Pencil />
                              </button>
                              <button
                                className="icon-button"
                                title="Revision history"
                                onClick={() => setHistoryJobId(j.id)}
                              >
                                <History />
                              </button>
                              <button
                                className="icon-button"
                                title="Archive opportunity"
                                onClick={() => {
                                  const n = jobs.map((x) =>
                                    x.id === j.id
                                      ? { ...x, published: false }
                                      : x,
                                  );
                                  setJobs(n);
                                  persist("jobs", n);
                                  notify("Opportunity archived");
                                }}
                              >
                                <MoreHorizontal />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {role === "admin" && path === "/admin/sources" && (
            <>
              <div className="page-head">
                <div>
                  <h1>Source registry</h1>
                  <p className="subhead">
                    Manage simulated providers. No external scraping is
                    performed.
                  </p>
                </div>
                <button
                  className="button primary"
                  onClick={ingest}
                  disabled={ingesting}
                >
                  <Activity />
                  {ingesting ? "Running…" : "Run demo ingestion"}
                </button>
              </div>
              <div className="source-table">
                {sources.map((s, i) => {
                  const count = records.filter((r) => r.source === s).length;
                  return (
                    <div className="source-row" key={s}>
                      <div className="source-logo large">{s[0]}</div>
                      <div className="source-info">
                        <strong>{s}</strong>
                        <span>
                          {s === "Google Jobs discovery"
                            ? "Discovery placeholder · simulated only"
                            : i < 4
                              ? "Job board provider · simulated"
                              : "Admin-submitted source"}
                        </span>
                      </div>
                      <span className="source-metric">
                        {count}
                        <small>records</small>
                      </span>
                      <span className="source-metric">
                        {
                          records.filter(
                            (r) => r.source === s && r.status === "Linked",
                          ).length
                        }
                        <small>accepted</small>
                      </span>
                      <span className="last-fetch">
                        <Clock3 /> {count ? "Today" : "Never fetched"}
                      </span>
                      <button
                        className={`switch ${enabled.includes(s) ? "enabled" : ""}`}
                        aria-label={`Toggle ${s}`}
                        onClick={() => {
                          const n = enabled.includes(s)
                            ? enabled.filter((x) => x !== s)
                            : [...enabled, s];
                          setEnabled(n);
                          persist("sources", n);
                        }}
                      >
                        <i />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="notice">
                <AlertTriangle />
                <p>
                  <strong>Google Jobs discovery is a placeholder.</strong> This
                  prototype does not scrape Google or fetch external listings.
                  Production sources must have an authorized API, written
                  permission, or a license. Proxy/rendering services do not
                  override source terms; protected marketplace scraping is not
                  part of the ingestion plan.
                </p>
              </div>
            </>
          )}
        </div>
      </main>
      {toast && (
        <div className="toast">
          <CheckCircle2 />
          {toast}
        </div>
      )}
      {showImport && (
        <div className="modal-scrim" onClick={() => setShowImport(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Import opportunity URL</h2>
                <p>
                  URL submission is simulated. Records stay in review until an
                  admin validates the fields.
                </p>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowImport(false)}
              >
                <X />
              </button>
            </div>
            <label>
              Employer listing URL
              <input
                type="url"
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                placeholder="https://careers.company.com/jobs/123"
              />
            </label>
            <div className="modal-actions">
              <button
                className="button secondary"
                onClick={() => setShowImport(false)}
              >
                Cancel
              </button>
              <button className="button primary" onClick={importOpportunityUrl}>
                <Upload />
                Add to review queue
              </button>
            </div>
          </div>
        </div>
      )}
      {showAdd && (
        <div className="modal-scrim" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Add opportunity</h2>
                <p>Create a draft for admin review.</p>
              </div>
              <button className="icon-button" onClick={() => setShowAdd(false)}>
                <X />
              </button>
            </div>
            <label>
              Role title
              <input
                value={recordForm.title}
                onChange={(e) =>
                  setRecordForm({ ...recordForm, title: e.target.value })
                }
                placeholder="e.g. Product Design Intern"
              />
            </label>
            <label>
              Company
              <input
                value={recordForm.company}
                onChange={(e) =>
                  setRecordForm({ ...recordForm, company: e.target.value })
                }
                placeholder="Company name"
              />
            </label>
            <div className="form-row">
              <label>
                Location
                <input
                  value={recordForm.location}
                  onChange={(e) =>
                    setRecordForm({ ...recordForm, location: e.target.value })
                  }
                />
              </label>
              <label>
                Job type
                <select
                  value={recordForm.type}
                  onChange={(e) =>
                    setRecordForm({
                      ...recordForm,
                      type: e.target.value as Job["type"],
                    })
                  }
                >
                  <option>Internship</option>
                  <option>Full-time</option>
                </select>
              </label>
            </div>
            <div className="modal-actions">
              <button
                className="button secondary"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </button>
              <button className="button primary" onClick={addOpportunity}>
                Create draft <ArrowRight />
              </button>
            </div>
          </div>
        </div>
      )}
      {reviewId && path != "/admin/review" && review && (
        <div className="modal-scrim" onClick={() => setReviewId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Review source record</h2>
                <p>
                  {review.source} · {review.externalId}
                </p>
              </div>
              <button className="icon-button" onClick={() => setReviewId(null)}>
                <X />
              </button>
            </div>
            <ReviewDetail
              key={review.id}
              record={review}
              opportunities={jobs}
              onApprove={(id, normalized, linkToId) =>
                approveRecord(id, normalized, linkToId)
              }
              onReject={rejectRecord}
              onDraft={() => {}}
            />
          </div>
        </div>
      )}
      {editingJob && (
        <div className="modal-scrim" onClick={() => setEditingJob(null)}>
          <div
            className="modal edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <h2>Edit opportunity</h2>
                <p>Changes create a revision snapshot.</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setEditingJob(null)}
              >
                <X />
              </button>
            </div>
            <label>
              Role title
              <input
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
              />
            </label>
            <label>
              Company
              <input
                value={editForm.company}
                onChange={(e) =>
                  setEditForm({ ...editForm, company: e.target.value })
                }
              />
            </label>
            <div className="form-row">
              <label>
                Location
                <input
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm({ ...editForm, location: e.target.value })
                  }
                />
              </label>
              <label>
                Compensation
                <input
                  value={editForm.salary}
                  onChange={(e) =>
                    setEditForm({ ...editForm, salary: e.target.value })
                  }
                />
              </label>
            </div>
            <label>
              Application URL
              <input
                value={editForm.url}
                onChange={(e) =>
                  setEditForm({ ...editForm, url: e.target.value })
                }
              />
            </label>
            <label>
              Description
              <textarea
                rows={5}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
              />
            </label>
            <div className="modal-actions">
              <button
                className="button secondary"
                onClick={() => setEditingJob(null)}
              >
                Cancel
              </button>
              <button
                className="button primary"
                onClick={() => {
                  const prev = revisions[editingJob.id] || [];
                  const nextRevisions = {
                    ...revisions,
                    [editingJob.id]: [editingJob, ...prev],
                  };
                  setRevisions(nextRevisions);
                  persist("revisions", nextRevisions);
                  const updated = { ...editingJob, ...editForm };
                  const next = jobs.map((x) =>
                    x.id === updated.id ? updated : x,
                  );
                  setJobs(next);
                  persist("jobs", next);
                  setEditingJob(null);
                  notify("Opportunity updated and revision saved");
                }}
              >
                Save changes <Check />
              </button>
            </div>
          </div>
        </div>
      )}
      {historyJobId && (
        <div className="modal-scrim" onClick={() => setHistoryJobId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Revision history</h2>
                <p>{jobs.find((j) => j.id === historyJobId)?.title}</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setHistoryJobId(null)}
              >
                <X />
              </button>
            </div>
            {(revisions[historyJobId] || []).length ? (
              (revisions[historyJobId] || []).map((r, i) => (
                <div className="revision-row" key={i}>
                  <strong>{r.title}</strong>
                  <span>
                    {r.company} · {r.location} · {r.salary}
                  </span>
                  <p>{r.description}</p>
                </div>
              ))
            ) : (
              <Empty text="No edits have been recorded. Current listing is the original revision." />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [flowInView, setFlowInView] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const flowRef = useRef<HTMLElement>(null);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const video = videoRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!video) return;
    const syncPlayback = () => {
      if (preference.matches) {
        video.pause();
        return;
      }
      void video.play().catch(() => {
        // Keep the CSS background visible if browser policy blocks autoplay.
      });
    };
    syncPlayback();
    preference.addEventListener("change", syncPlayback);
    return () => {
      preference.removeEventListener("change", syncPlayback);
      video.pause();
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReduceMotion(preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    const section = flowRef.current;
    if (!section || reduceMotion) {
      setFlowInView(false);
      return;
    }
    if (!("IntersectionObserver" in window)) {
      setFlowInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setFlowInView(entry.isIntersecting),
      { threshold: 0.18 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [reduceMotion]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    const closeOnDesktop = () => {
      if (window.innerWidth > 760) closeMenu();
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [menuOpen]);

  return (
    <div className={`public-shell landing-shell${menuOpen ? " menu-open" : ""}`}>
      <section className="landing-intro" id="top" aria-label="LCC Opportunity Tracker">
        <video
          ref={videoRef}
          className="landing-background-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/hero-video-boomerang.mp4" type="video/mp4" />
        </video>
        <header className="public-header">
          <Link className="public-logo" to="/" aria-label="LCC Opportunity Tracker home">
            <span className="public-logo-mark">L</span>
            <span>LCC <small>OPPORTUNITY TRACKER</small></span>
          </Link>
          <nav className="public-nav" aria-label="Main navigation">
            <Link to="/login?workspace=student">For students</Link>
            <Link to="/login?workspace=admin">For administrators</Link>
            <a href="#ingestion-flow">How opportunities arrive</a>
          </nav>
          <Link className="public-header-cta" to="/login">
            Enter workspace <ArrowRight aria-hidden="true" />
          </Link>
          <button
            className="public-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-controls="public-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
          <div className="public-menu-backdrop" onClick={closeMenu} aria-hidden="true" />
          <nav
            id="public-navigation"
            className="public-mobile-nav"
            aria-label="Main navigation"
            aria-hidden={!menuOpen}
          >
            <Link to="/login?workspace=student" onClick={closeMenu}>For students</Link>
            <Link to="/login?workspace=admin" onClick={closeMenu}>For administrators</Link>
            <a href="#ingestion-flow" onClick={closeMenu}>How opportunities arrive</a>
          </nav>
        </header>
        <main className="public-hero">
          <div className="public-hero-copy">
            <div className="public-badge">
              <Sparkles aria-hidden="true" />
              Off-campus opportunities, organized
            </div>
            <h1>Find your next role with <em>more clarity.</em></h1>
            <p className="public-lede">
              Explore roles that fit your profile, understand why they match, and
              keep every application in one place.
            </p>
            <div className="public-actions">
              <Link className="public-button public-button-solid" to="/login?workspace=student">
                Open student workspace <ArrowRight aria-hidden="true" />
              </Link>
              <Link className="public-button public-button-glass" to="/login?workspace=admin">
                LCC administrator
              </Link>
            </div>
          </div>
          <div className="public-hero-visual" aria-hidden="true">
            <span className="public-hero-word">CLARITY</span>
          </div>
        </main>
        <footer className="public-highlights" aria-label="Workspace features">
          <div className="public-highlight">
            <BriefcaseBusiness aria-hidden="true" />
            <span>Profile-based role matches</span>
          </div>
          <div className="public-highlight">
            <ShieldCheck aria-hidden="true" />
            <span>Source details for each listing</span>
          </div>
          <div className="public-highlight">
            <Activity aria-hidden="true" />
            <span>One place to track applications</span>
          </div>
        </footer>
        <p className="public-demo-note">Prototype experience · Data stays in this browser</p>
      </section>
      <section
        ref={flowRef}
        className={`ingestion-story${flowInView ? " flow-in-view" : ""}`}
        id="ingestion-flow"
        aria-labelledby="ingestion-heading"
      >
        <div className="ingestion-story-inner">
          <div className="ingestion-story-heading">
            <div>
              <h2 id="ingestion-heading">From a source listing to a student-ready opportunity.</h2>
              <p className="ingestion-story-lede">
                Every opportunity follows a traceable route: collected from an
                approved source, checked for quality, reviewed, then published
                with its original application link.
              </p>
            </div>
            <p className="ingestion-architecture-note">
              <span><ShieldCheck aria-hidden="true" />Source access comes first</span>
              Publicly visible does not mean approved to collect. Protected
              marketplaces stay out unless LCC has a licensed feed or written
              permission.
            </p>
          </div>
          <div className="ingestion-flow" role="group" aria-label="Opportunity ingestion workflow">
            <svg className="ingestion-flow-rail" viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true">
              <path className="flow-rail-base" d="M100 35H900" />
              <path className="flow-rail-live" d="M100 35H900" />
              {[100, 300, 500, 700, 900].map((x) => (
                <circle className="flow-rail-node" cx={x} cy="35" r="5" key={x} />
              ))}
              {flowInView && !reduceMotion && (
                <circle className="flow-packet" r="5">
                  <animateMotion
                    dur="12s"
                    repeatCount="indefinite"
                    path="M100 35H900"
                    calcMode="linear"
                  />
                </circle>
              )}
            </svg>
            <div className="ingestion-flow-steps">
              <article className="ingestion-flow-step">
                <span className="flow-step-node"><Building2 aria-hidden="true" /></span>
                <span className="flow-step-label">Source</span>
                <h3>Approved at the source</h3>
                <p>Employer ATS boards, permitted career pages, and licensed or partner feeds.</p>
                <span className="flow-step-detail">Greenhouse · Lever · Ashby</span>
              </article>
              <article className="ingestion-flow-step">
                <span className="flow-step-node"><Activity aria-hidden="true" /></span>
                <span className="flow-step-label">Collect</span>
                <h3>One adapter per format</h3>
                <p>Approved APIs, job markup, and sitemaps feed a scheduled worker.</p>
                <span className="flow-step-detail">Scoped · paced · resumable</span>
              </article>
              <article className="ingestion-flow-step">
                <span className="flow-step-node"><CheckCircle2 aria-hidden="true" /></span>
                <span className="flow-step-label">Validate</span>
                <h3>Normalize with evidence</h3>
                <p>Fields are cleaned and checked; missing information stays unknown.</p>
                <span className="flow-step-detail">One shared opportunity schema</span>
              </article>
              <article className="ingestion-flow-step">
                <span className="flow-step-node"><ShieldCheck aria-hidden="true" /></span>
                <span className="flow-step-label">Review</span>
                <h3>Resolve, then review</h3>
                <p>Stable IDs prevent repeats. Possible duplicates and conflicts go to an admin.</p>
                <span className="flow-step-detail">No fuzzy auto-merges</span>
              </article>
              <article className="ingestion-flow-step">
                <span className="flow-step-node"><BriefcaseBusiness aria-hidden="true" /></span>
                <span className="flow-step-label">Publish</span>
                <h3>Student-ready listings</h3>
                <p>Approved records reach the catalogue with provenance and the employer link.</p>
                <span className="flow-step-detail">Reviewed · traceable · current</span>
              </article>
            </div>
          </div>
          <div className="ingestion-story-footer">
            <p><span className="prototype-indicator" />Architecture preview · this prototype uses local fixtures and fetches no external listings.</p>
            <Link to="/login?workspace=student">
              Explore the student workspace <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function DemoLogin({
  students,
  onSignIn,
}: {
  students: Student[];
  onSignIn: (role: "student" | "admin", studentId: string) => void;
}) {
  const location = useLocation();
  const requestedWorkspace = new URLSearchParams(location.search).get("workspace");
  const [workspace, setWorkspace] = useState<"student" | "admin">(
    requestedWorkspace === "admin" ? "admin" : "student",
  );
  const [studentId, setStudentId] = useState(students[0]?.id ?? "s1");
  const activeStudent = students.find((student) => student.id === studentId) ?? students[0];
  const [email, setEmail] = useState(
    requestedWorkspace === "admin" ? "admin.demo@lcc.edu" : activeStudent?.email ?? "",
  );
  const [password, setPassword] = useState("");
  function chooseWorkspace(next: "student" | "admin") {
    setWorkspace(next);
    setPassword("");
    setEmail(next === "admin" ? "admin.demo@lcc.edu" : activeStudent?.email ?? "");
  }

  function chooseStudent(id: string) {
    setStudentId(id);
    const student = students.find((item) => item.id === id);
    if (student) setEmail(student.email);
  }

  return (
    <div className="public-shell login-shell">
      <header className="public-header login-header">
        <Link className="public-logo" to="/" aria-label="LCC Opportunity Tracker home">
          <span className="public-logo-mark">L</span>
          <span>LCC <small>OPPORTUNITY TRACKER</small></span>
        </Link>
        <Link className="login-back" to="/">
          <ChevronRight aria-hidden="true" /> Back to home
        </Link>
      </header>
      <main className="login-main">
        <section className="login-panel" aria-labelledby="login-heading">
          <div className="login-panel-mark"><Workflow aria-hidden="true" /></div>
          <p className="login-eyebrow">LCC OPPORTUNITY TRACKER</p>
          <h1 id="login-heading">Welcome to your workspace</h1>
          <p className="login-intro">
            Choose a demo workspace to continue to the matching dashboard.
          </p>
          <div className="workspace-picker" role="group" aria-label="Choose workspace">
            <button
              type="button"
              aria-pressed={workspace === "student"}
              className={workspace === "student" ? "active" : ""}
              onClick={() => chooseWorkspace("student")}
            >
              Student
            </button>
            <button
              type="button"
              aria-pressed={workspace === "admin"}
              className={workspace === "admin" ? "active" : ""}
              onClick={() => chooseWorkspace("admin")}
            >
              LCC administrator
            </button>
          </div>
          <form
            className="login-form"
            onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              onSignIn(workspace, studentId);
            }}
          >
            {workspace === "student" && (
              <label>
                Demo student profile
                <select value={studentId} onChange={(event) => chooseStudent(event.target.value)}>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} · {student.branch}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                value={workspace === "student" ? activeStudent?.email ?? email : email}
                onChange={(event) => setEmail(event.target.value)}
                readOnly={workspace === "student"}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Enter any password for this demo"
                required
              />
            </label>
            <button className="login-submit" type="submit">
              Continue to {workspace === "student" ? "student" : "admin"} workspace
              <ArrowRight aria-hidden="true" />
            </button>
          </form>
          <div className="demo-login-notice">
            <ShieldCheck aria-hidden="true" />
            <p>
              Demo sign-in only. Any password works; credentials are not saved.
              Profile and dashboard changes stay in this browser.
            </p>
          </div>
        </section>
      </main>
      <p className="login-footer">Prototype access · No real account is created</p>
    </div>
  );
}

function JobRow({
  item,
  saved,
  onSave,
  onOpen,
}: {
  item: { job: Job; score: number; eligibility: string; reasons: string[] };
  saved: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  const { job, score, eligibility, reasons } = item;
  return (
    <article className="job-row">
      <div className="company-mark">{job.logo}</div>
      <div className="job-main">
        <div className="job-topline">
          <button className="job-title" onClick={onOpen}>
            {job.title}
          </button>
          <span className="verified">
            <CheckCircle2 /> Verified
          </span>
        </div>
        <div className="job-company">
          {job.company}
          <span>·</span>
          {job.type}
          <span>·</span>
          <MapPin />
          {job.location}
          <span>·</span>
          {job.mode}
        </div>
        <div className="job-tags">
          {job.skills.slice(0, 4).map((s) => (
            <span key={s}>{s}</span>
          ))}
          {job.skills.length > 4 && <span>+{job.skills.length - 4}</span>}
        </div>
        <div className="job-explain">
          <span
            className={`eligibility ${eligibility === "Eligible" ? "good" : eligibility === "Not eligible" ? "bad" : "unclear"}`}
          >
            {eligibility === "Eligible" ? <CheckCircle2 /> : <AlertTriangle />}
            {eligibility}
          </span>
          <span>
            {reasons[0] || "Complete your profile to improve this match"}
          </span>
        </div>
      </div>
      <div className="job-aside">
        <span className="match-label">MATCH</span>
        <strong className={score > 70 ? "high" : ""}>{score}%</strong>
        <span className="salary">{job.salary}</span>
        <span className="deadline">
          <Clock3 /> Closes{" "}
          {new Date(job.deadline).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </span>
        <div className="job-actions">
          <button
            className={`save-button ${saved ? "saved" : ""}`}
            onClick={onSave}
            aria-label={saved ? "Unsave opportunity" : "Save opportunity"}
          >
            <Bookmark />
          </button>
          <button className="button small-primary" onClick={onOpen}>
            View role <ArrowRight />
          </button>
        </div>
      </div>
    </article>
  );
}
function CompactJob({ job, onClick }: { job: Job; onClick: () => void }) {
  return (
    <button className="compact-job" onClick={onClick}>
      <div className="company-mark small">{job.logo}</div>
      <div>
        <strong>{job.title}</strong>
        <span>
          {job.company} · {job.location}
        </span>
      </div>
      <div className="compact-date">
        <b>
          {new Date(job.deadline).toLocaleDateString("en-IN", {
            day: "numeric",
          })}
        </b>
        <span>
          {new Date(job.deadline).toLocaleDateString("en-IN", {
            month: "short",
          })}
        </span>
      </div>
    </button>
  );
}
function StatusTag({ status }: { status: Status }) {
  return (
    <span className={`status-tag ${status.toLowerCase().replaceAll(" ", "-")}`}>
      {status}
    </span>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="empty">
      <div>
        <Search />
      </div>
      <p>{text}</p>
    </div>
  );
}
function Kpi({
  title,
  value,
  delta,
  icon,
  warning = false,
}: {
  title: string;
  value: string;
  delta: string;
  icon: React.ReactNode;
  warning?: boolean;
}) {
  return (
    <div className="admin-kpi">
      <div className={`kpi-icon ${warning ? "warn" : ""}`}>{icon}</div>
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{delta}</small>
    </div>
  );
}
function ReviewDetail({
  record,
  opportunities,
  onApprove,
  onReject,
  onDraft,
}: {
  record: SourceRecord;
  onApprove: (
    id: string,
    normalized?: Record<string, string>,
    linkToId?: string,
  ) => void;
  opportunities: Job[];
  onReject: (id: string) => void;
  onDraft: (id: string) => void;
}) {
  const [normalized, setNormalized] = useState({
    title: record.raw.title || "",
    company: record.raw.company || "",
    location: record.raw.location || "",
    deadline: record.raw.deadline || "",
    applicationUrl: record.raw.applicationUrl || record.url,
  });
  const [linkToId, setLinkToId] = useState("");
  const canPublish = (() => {
    try {
      const url = new URL(normalized.applicationUrl);
      return Boolean(
        normalized.title.trim() &&
        normalized.company.trim() &&
        normalized.location.trim() &&
        normalized.deadline &&
        ["http:", "https:"].includes(url.protocol),
      );
    } catch {
      return false;
    }
  })();
  return (
    <div className="review-inspector">
      <div className="inspector-heading">
        <div>
          <span className="source-chip">{record.source}</span>
          <h2>{record.raw.title || "Incomplete source record"}</h2>
          <p>Last seen {record.lastSeen}</p>
        </div>
        <span
          className={`classification ${record.classification.toLowerCase().includes("duplicate") ? "warn" : record.classification.toLowerCase().includes("invalid") ? "danger" : ""}`}
        >
          {record.classification}
        </span>
      </div>
      {record.warnings.length > 0 && (
        <div className="warning-box">
          <AlertTriangle />
          <div>
            <strong>Review warnings</strong>
            {record.warnings.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
        </div>
      )}
      <div className="review-columns">
        <div>
          <h3>Source observation</h3>
          <div className="data-field">
            <small>Original source URL</small>
            <a href={record.url} target="_blank" rel="noreferrer">
              {record.url}
              <ExternalLink />
            </a>
          </div>
          <div className="data-field">
            <small>External record ID</small>
            <strong>{record.externalId}</strong>
          </div>
          <div className="data-field">
            <small>Raw extracted fields</small>
            <pre>{JSON.stringify(record.raw, null, 2)}</pre>
          </div>
        </div>
        <div>
          <h3>Normalized opportunity</h3>
          <label>
            Role title
            <input
              value={normalized.title}
              onChange={(e) =>
                setNormalized({ ...normalized, title: e.target.value })
              }
            />
          </label>
          <label>
            Company
            <input
              value={normalized.company}
              onChange={(e) =>
                setNormalized({ ...normalized, company: e.target.value })
              }
            />
          </label>
          <label>
            Location
            <input
              value={normalized.location}
              onChange={(e) =>
                setNormalized({ ...normalized, location: e.target.value })
              }
            />
          </label>
          <label>
            Application URL
            <input
              value={normalized.applicationUrl}
              onChange={(e) =>
                setNormalized({ ...normalized, applicationUrl: e.target.value })
              }
            />
          </label>
          <label>
            Application deadline
            <input
              type="date"
              value={normalized.deadline}
              onChange={(e) =>
                setNormalized({ ...normalized, deadline: e.target.value })
              }
            />
          </label>
        </div>
      </div>
      {record.classification.toLowerCase().includes("duplicate") &&
        (() => {
          const candidate = opportunities
            .map((job) => ({ job, score: sourceSimilarity(record.raw, job) }))
            .sort((a, b) => b.score.score - a.score.score)[0];
          return candidate ? (
            <div className="duplicate-insight">
              <AlertTriangle />
              <span>
                <strong>
                  Possible duplicate: {candidate.job.company} ·{" "}
                  {candidate.job.title}.
                </strong>
                {` Company similarity ${Math.round(candidate.score.company * 100)}%, title similarity ${Math.round(candidate.score.title * 100)}%, location ${candidate.score.location ? "matches" : "differs or is unknown"}. Review the requisition URL before linking; similar names can represent separate openings.`}
              </span>
            </div>
          ) : null;
        })()}
      {record.classification.toLowerCase().includes("duplicate") && (
        <label className="link-target">
          Link this observation to an existing canonical opportunity
          <select
            value={linkToId}
            onChange={(e) => setLinkToId(e.target.value)}
          >
            <option value="">Choose a canonical opportunity</option>
            {opportunities
              .filter((job) => job.published)
              .map((job) => (
                <option value={job.id} key={job.id}>
                  {job.company} · {job.title} · {job.location}
                </option>
              ))}
          </select>
        </label>
      )}
      <div className="review-actions">
        {record.classification.toLowerCase().includes("duplicate") && (
          <button
            className="button secondary"
            disabled={!linkToId}
            onClick={() => onApprove(record.id, normalized, linkToId)}
          >
            Link to selected role
          </button>
        )}
        <button
          className="button danger-button"
          onClick={() => onReject(record.id)}
        >
          Reject
        </button>
        <button className="button secondary" onClick={() => onDraft(record.id)}>
          Save as draft
        </button>
        <button
          className="button primary"
          disabled={!canPublish}
          onClick={() => onApprove(record.id, normalized)}
        >
          <Check />
          Approve and publish
        </button>
      </div>
    </div>
  );
}
function Profile({
  student,
  students,
  onSelect,
  onSave,
}: {
  student: Student;
  students: Student[];
  onSelect: (id: string) => void;
  onSave: (s: Student) => void;
}) {
  const [form, setForm] = useState(student);
  const [skills, setSkills] = useState(student.skills.join(", "));
  const [interests, setInterests] = useState(student.interests.join(", "));
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Your student profile</h1>
          <p className="subhead">
            Recommendations refresh automatically when you save.
          </p>
        </div>
        <label className="demo-profile">
          Demo profile
          <select value={student.id} onChange={(e) => onSelect(e.target.value)}>
            {students.map((x) => (
              <option value={x.id} key={x.id}>
                {x.name} · {x.branch}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="profile-form">
        <div className="form-grid">
          <label>
            Full name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            College email
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Degree / branch
            <select
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            >
              {[
                "Computer Science",
                "Data Science",
                "Design",
                "Information Technology",
                "Electronics",
                "Business",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Graduation year
            <select
              value={form.year}
              onChange={(e) => setForm({ ...form, year: +e.target.value })}
            >
              {[2026, 2027, 2028, 2029].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            CGPA (optional)
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.cgpa ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  cgpa: e.target.value === "" ? null : +e.target.value,
                })
              }
            />
          </label>
          <label>
            Preferred job types
            <select
              value={form.types[0]}
              onChange={(e) => setForm({ ...form, types: [e.target.value] })}
            >
              <option>Internship</option>
              <option>Full-time</option>
            </select>
          </label>
          <label className="wide">
            Skills <span className="label-hint">Separate with commas</span>
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, Python, SQL"
            />
          </label>
          <label className="wide">
            Areas of interest{" "}
            <span className="label-hint">Separate with commas</span>
            <input
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="Frontend, AI, Product"
            />
          </label>
          <label className="wide">
            Preferred locations{" "}
            <span className="label-hint">Separate with commas</span>
            <input
              value={form.locations.join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  locations: e.target.value
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
                })
              }
            />
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={form.remote}
              onChange={(e) => setForm({ ...form, remote: e.target.checked })}
            />{" "}
            Include remote opportunities in my recommendations
          </label>
        </div>
        <div className="profile-actions">
          <span>
            <ShieldCheck />
            Your profile is private to you.
          </span>
          <button
            className="button primary"
            onClick={() =>
              onSave({
                ...form,
                skills: skills
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
                interests: interests
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
              })
            }
          >
            Save profile <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}
function OpportunityDetail({
  id,
  jobs,
  student,
  saved,
  reported,
  onReport,
  onSave,
  application,
  onApply,
  onBack,
}: {
  id: string;
  jobs: Job[];
  student: Student;
  saved: string[];
  reported: string[];
  onReport: (id: string) => void;
  onSave: (id: string) => void;
  application?: { status: Status; note: string };
  onApply: (id: string) => void;
  onBack: () => void;
}) {
  const j = jobs.find((x) => x.id === id);
  if (!j) return <Empty text="Opportunity not found." />;
  const m = matchJob(j, student);
  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← Back to opportunities
      </button>
      <div className="detail-head">
        <div className="company-mark large">{j.logo}</div>
        <div>
          <div className="detail-meta">
            <span>{j.company}</span>
            <span>·</span>
            <span>{j.type}</span>
            <span>·</span>
            <span>{j.mode}</span>
          </div>
          <h1>{j.title}</h1>
          <div className="detail-location">
            <MapPin />
            {j.location}
            <span>·</span>
            {j.salary}
          </div>
        </div>
        <button
          className={`save-button detail-save ${saved.includes(j.id) ? "saved" : ""}`}
          onClick={() => onSave(j.id)}
        >
          <Bookmark />
          {saved.includes(j.id) ? "Saved" : "Save role"}
        </button>
      </div>
      <div className="detail-layout">
        <article className="detail-body">
          <div className="detail-section">
            <h2>About the role</h2>
            <p>{j.description}</p>
          </div>
          <div className="detail-section">
            <h2>Skills and experience</h2>
            <p>
              These are the skills listed by the source. Review the employer
              page for full requirements.
            </p>
            <div className="job-tags">
              {j.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
          <div className="detail-section">
            <h2>Eligibility</h2>
            <div
              className={`eligibility ${m.eligibility === "Eligible" ? "good" : m.eligibility === "Not eligible" ? "bad" : "unclear"}`}
            >
              {m.eligibility === "Eligible" ? (
                <CheckCircle2 />
              ) : (
                <AlertTriangle />
              )}
              {m.eligibility}
            </div>
            <p>
              {m.reasons.join(". ")}. Match score is a relevance estimate and
              does not guarantee eligibility or selection.
            </p>
          </div>
          <div className="detail-section">
            <h2>About the match</h2>
            <div className="match-breakdown">
              <strong>{m.score}%</strong>
              <span>relevance match</span>
              <p>
                Skills overlap and your role interests contribute most to this
                score, followed by location and job type.
              </p>
            </div>
          </div>
          <div className="detail-section">
            <h2>Original listing</h2>
            <a
              className="original-link"
              href={j.url}
              target="_blank"
              rel="noreferrer"
            >
              View the employer listing <ExternalLink />
            </a>
            <button
              className="report-link"
              disabled={reported.includes(j.id)}
              onClick={() => onReport(j.id)}
            >
              {reported.includes(j.id)
                ? "Report received"
                : "Report incorrect or expired listing"}
            </button>
          </div>
        </article>
        <aside className="apply-panel">
          <h3>Application details</h3>
          <div>
            <small>Application deadline</small>
            <strong>
              {new Date(j.deadline).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </strong>
          </div>
          <div>
            <small>Compensation</small>
            <strong>{j.salary}</strong>
          </div>
          <div>
            <small>Source</small>
            <strong>{j.source}</strong>
          </div>
          {application && (
            <div>
              <small>Your status</small>
              <StatusTag status={application.status} />
            </div>
          )}
          <button className="button primary full" onClick={() => onApply(j.id)}>
            {application ? "Continue application" : "Apply on employer site"}
            <ExternalLink />
          </button>
          <p>You’ll continue to the employer’s original application page.</p>
        </aside>
      </div>
    </>
  );
}
function Applications({
  jobs,
  apps,
  onStatus,
  onNote,
}: {
  jobs: Job[];
  apps: Record<string, { status: Status; note: string }>;
  onStatus: (id: string, s: Status) => void;
  onNote: (id: string, n: string) => void;
}) {
  const items = Object.entries(apps);
  const stages: Status[] = [
    "Saved",
    "Applied",
    "Online Assessment",
    "Interview",
    "Selected",
    "Rejected",
    "Withdrawn",
  ];
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Application tracker</h1>
          <p className="subhead">
            Keep every application and next step in one place.
          </p>
        </div>
      </div>
      <div className="tracker-summary">
        {["Applied", "Online Assessment", "Interview", "Selected"].map((s) => (
          <div key={s}>
            <span>{s}</span>
            <strong>{items.filter(([, a]) => a.status === s).length}</strong>
          </div>
        ))}
      </div>
      {items.length ? (
        <div className="application-list">
          {items.map(([id, a]) => {
            const j = jobs.find((x) => x.id === id);
            if (!j) return null;
            return (
              <article className="application-card" key={id}>
                <div className="company-mark">{j.logo}</div>
                <div className="application-main">
                  <div>
                    <h3>{j.title}</h3>
                    <p>
                      {j.company} · {j.location}
                    </p>
                  </div>
                  <div className="application-controls">
                    <label>
                      Status
                      <select
                        value={a.status}
                        onChange={(e) => onStatus(id, e.target.value as Status)}
                      >
                        {stages.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Notes
                      <input
                        value={a.note}
                        onChange={(e) => onNote(id, e.target.value)}
                        placeholder="Add a reminder or note"
                      />
                    </label>
                  </div>
                  <div className="application-date">
                    <small>Deadline</small>
                    <strong>
                      {new Date(j.deadline).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Empty text="You have no applications yet. Open a role and select Apply to start tracking." />
      )}
      <div className="privacy-foot">
        <ShieldCheck /> Your application records are private and only visible in
        this demo account.
      </div>
    </>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);

if (import.meta.hot) {
  import.meta.hot.dispose(() => root.unmount());
}
