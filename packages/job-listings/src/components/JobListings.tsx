import { useMemo, useState } from "react";
import type { Job, JobListingsFilter, JobListingsLabels } from "../types";
import { cn, filterJobs } from "../lib/utils";
import { JobCard } from "./JobCard";
import { JobDetail } from "./JobDetail";
import { JobFilters } from "./JobFilters";

export interface JobListingsProps {
  jobs: Job[];
  className?: string;
  labels?: JobListingsLabels;
  initialFilters?: JobListingsFilter;
  selectedJobId?: string | null;
  onSelectJob?: (job: Job | null) => void;
  onApply?: (job: Job) => void;
  showFilters?: boolean;
}

export function JobListings({
  jobs,
  className,
  labels,
  initialFilters,
  selectedJobId,
  onSelectJob,
  onApply,
  showFilters = true,
}: JobListingsProps) {
  const [filters, setFilters] = useState<JobListingsFilter>(
    initialFilters ?? { employmentType: "all", workplaceType: "all", department: "all" },
  );
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null,
  );

  const controlled = selectedJobId !== undefined;
  const activeId = controlled ? selectedJobId : internalSelectedId;

  const publishedJobs = useMemo(
    () => jobs.filter((job) => job.status === "published"),
    [jobs],
  );
  const visibleJobs = useMemo(
    () => filterJobs(publishedJobs, filters),
    [publishedJobs, filters],
  );
  const selectedJob =
    visibleJobs.find((job) => job.id === activeId) ??
    publishedJobs.find((job) => job.id === activeId) ??
    null;

  const selectJob = (job: Job | null) => {
    if (!controlled) {
      setInternalSelectedId(job?.id ?? null);
    }
    onSelectJob?.(job);
  };

  return (
    <div className={cn("jl-root", className)}>
      <div className="jl-stack">
        <header className="jl-header">
          <h1>{labels?.title ?? "Open roles"}</h1>
          <p>
            {labels?.subtitle ??
              "Browse published openings and find the next role on your team."}
          </p>
        </header>

        {selectedJob ? (
          <JobDetail
            job={selectedJob}
            labels={labels}
            onBack={() => selectJob(null)}
            onApply={onApply}
          />
        ) : (
          <>
            {showFilters ? (
              <JobFilters
                jobs={publishedJobs}
                value={filters}
                onChange={setFilters}
                labels={labels}
              />
            ) : null}

            {visibleJobs.length === 0 ? (
              <div className="jl-empty">
                <h3>{labels?.emptyTitle ?? "No matching roles"}</h3>
                <p>
                  {labels?.emptyDescription ??
                    "Try clearing filters or check back soon for new openings."}
                </p>
              </div>
            ) : (
              <div className="jl-grid jl-grid-2">
                {visibleJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSelect={selectJob}
                    viewDetailsLabel={labels?.viewDetailsLabel}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
