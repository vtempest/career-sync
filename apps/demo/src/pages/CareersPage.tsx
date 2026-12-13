import { useEffect, useState } from "react";
import { JobListings, type Job } from "job-listings";
import { listPublishedJobs } from "../lib/api";

export default function CareersPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listPublishedJobs()
      .then((data) => {
        if (active) setJobs(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load jobs");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="demo-hero">
        <h1>Build with Northwind Labs</h1>
        <p>
          A live Cloudflare Workers demo of the{" "}
          <code>job-listings</code> npm package — public board plus admin CRUD
          backed by D1.
        </p>
      </section>

      {loading ? <div className="demo-loading">Loading openings…</div> : null}
      {error ? <div className="demo-error">{error}</div> : null}

      {!loading && !error ? (
        <div className="demo-panel">
          <JobListings
            jobs={jobs}
            labels={{
              title: "Open roles",
              subtitle: "Published listings from the Workers + D1 API.",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
