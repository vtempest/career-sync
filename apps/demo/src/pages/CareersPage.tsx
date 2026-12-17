import { useEffect, useState } from "react";
import { Link } from "react-router";
import { JobListings, type Job } from "jobs-portal";
import { listPublishedJobs } from "../lib/api";

const CAREERS_IMAGE =
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80";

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
    <div className="demo-careers">
      {error ? <div className="demo-error">{error}</div> : null}

      <div className="demo-hiring-banner">
        <div>
          <strong>Interview faster</strong>
          <p>
            Schedule a call or open a screening room — same Braintrust-style
            hiring tools recruiters use on the Hiring tab.
          </p>
        </div>
        <div className="demo-hiring-banner-actions">
          <Link className="demo-link-btn" to="/schedule">
            Choose a time
          </Link>
          <Link className="demo-link-btn demo-link-btn-secondary" to="/hiring">
            Hiring workspace
          </Link>
        </div>
      </div>

      <JobListings
        jobs={jobs}
        loading={loading}
        error={null}
        imageSrc={CAREERS_IMAGE}
        labels={{
          eyebrow: "We're hiring!",
          title: "Join our team",
          subtitle:
            "We're a tight-knit group of optimists building hiring tools that feel human — and we're looking for kind, passionate folk to join us.",
          imageAlt: "Team collaborating around a table",
        }}
      />
    </div>
  );
}
