import { useEffect, useState } from "react";
import { JobListings, type Job } from "job-listings";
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
