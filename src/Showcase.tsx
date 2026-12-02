import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import type { Job, SourceRecord } from "./lib/data";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch("/showcase-api/" + path, options);
  if (!response.ok) throw new Error("The local showcase request failed. Check the showcase service and try again.");
  return response.json();
}

export function Showcase() {
  const [records, setRecords] = useState<SourceRecord[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const refresh = useCallback(async () => {
    const [review, catalogue] = await Promise.all([
      request<{ records: SourceRecord[] }>("records"),
      request<{ opportunities: Job[] }>("catalogue"),
    ]);
    setRecords(review.records);
    setJobs(catalogue.opportunities);
    setLoaded(true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.remove("public-page");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#ffffff");
    refresh().catch(error => setStatus(error.message)).finally(() => setBusy(false));
  }, [refresh]);

  async function run(record?: SourceRecord) {
    setBusy(true);
    try {
      let message: string;
      if (record) {
        const raw = record.raw;
        await request("records/" + record.id + "/approve", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: raw.title, company: raw.company, location: raw.location,
            application_url: record.url, description: raw.description, job_type: raw.type, work_mode: raw.mode }),
        });
        message = "Published to the showcase catalogue.";
      } else {
        const result = await request<{ new: number; changed: number; received: number }>("sync", { method: "POST" });
        message = `Sync complete. ${result.received} received, ${result.new} new, ${result.changed} changed.`;
      }
      await refresh();
      setStatus(message);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Showcase unavailable.");
    } finally {
      setBusy(false);
    }
  }

  const pending = records.filter(record => record.status === "Pending");
  return <main className="content showcase-page">
    <Link to="/"><ArrowLeft size={16} /> Back to LCC</Link>
    <h1>Greenhouse showcase</h1>
    <p>Sync fictional roles from a local Greenhouse-format board. Review a posting to publish it to this demo catalogue.</p>
    <button className="button primary" disabled={busy} onClick={() => void run()}><RefreshCw size={16} /> Sync demo board</button>
    <p role="status">{busy ? "Working…" : status}</p>
    <section aria-labelledby="demo-review"><h2 id="demo-review">Review queue</h2>
      {loaded && !pending.length && <p>{records.length ? "All synced postings have been reviewed." : "Sync the board to load postings for review."}</p>}
      {pending.map(record => <article className="panel" key={record.id}>
        <h3>{record.raw.title}</h3><p>{record.raw.company} · {record.raw.location}</p>
        <p>{record.raw.description}</p>
        <button className="button secondary" disabled={busy} onClick={() => void run(record)}>Approve posting</button>
      </article>)}
    </section>
    <section aria-labelledby="demo-catalogue"><h2 id="demo-catalogue">Showcase catalogue</h2>
      {loaded && !jobs.length && <p>Approved demo postings will appear here.</p>}
      {jobs.map(job => <article className="panel" key={job.id}><h3>{job.title}</h3>
        <p>{job.company} · {job.location} · {job.mode}</p><p>{job.description}</p></article>)}
    </section>
  </main>;
}
