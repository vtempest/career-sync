import * as React from "react";
import type { Job, JobListingsFilter, JobListingsLabels } from "../types";
import { cn, filterJobs } from "../lib/utils";
import { JobCard } from "./JobCard";
import { JobDetail } from "./JobDetail";
import { JobFilters } from "./JobFilters";
import { EmptyState } from "./EmptyState";

export interface JobListingsProps {
  jobs: Job[];
  loading?: boolean;
  error?: string | null;
  filters?: JobListingsFilter;
  onFiltersChange?: (filters: JobListingsFilter) => void;
  selectedJobId?: string | null;
  onSelectJob?: (job: Job | null) => void;
  labels?: JobListingsLabels;
  showFilters?: boolean;
  imageSrc?: string;
  className?: string;
}

const DEFAULT_LABELS: Required<JobListingsLabels> = {
  eyebrow: "We're hiring!",
  title: "Join our team",
  subtitle:
    "We're a tight-knit group of optimists working on making something amazing together — and we're looking for kind, passionate folk to join us on our journey.",
  searchPlaceholder: "Search roles, skills, or locations",
  emptyTitle: "No open roles right now",
  emptyDescription: "Check back soon or broaden your filters.",
  applyLabel: "Apply",
  remoteLabel: "Remote",
  viewDetailsLabel: "View details",
  backToListLabel: "Back to openings",
  imageAlt: "Team collaborating in the office",
};

export function JobListings({
  jobs,
  loading = false,
  error = null,
  filters: controlledFilters,
  onFiltersChange,
  selectedJobId,
  onSelectJob,
  labels,
  showFilters = false,
  imageSrc,
  className,
}: JobListingsProps) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels };
  const [internalFilters, setInternalFilters] = React.useState<JobListingsFilter>({
    query: "",
    employmentType: "all",
    workplaceType: "all",
    department: "all",
  });
  const [internalSelectedId, setInternalSelectedId] = React.useState<string | null>(
    null,
  );

  const filters = controlledFilters ?? internalFilters;
  const selectedId =
    selectedJobId !== undefined ? selectedJobId : internalSelectedId;

  const setFilters = (next: JobListingsFilter) => {
    if (onFiltersChange) onFiltersChange(next);
    else setInternalFilters(next);
  };

  const selectJob = (job: Job | null) => {
    if (onSelectJob) onSelectJob(job);
    else setInternalSelectedId(job?.id ?? null);
  };

  const visibleJobs = React.useMemo(
    () => filterJobs(jobs, filters),
    [jobs, filters],
  );
  const selectedJob = visibleJobs.find((job) => job.id === selectedId) ?? null;

  return (
    <div className={cn("jl-root", className)}>
      {selectedJob ? (
        <JobDetail
          job={selectedJob}
          onBack={() => selectJob(null)}
          applyLabel={mergedLabels.applyLabel}
          backLabel={mergedLabels.backToListLabel}
          remoteLabel={mergedLabels.remoteLabel}
        />
      ) : (
        <section className="jl-careers">
          <div className="jl-careers-copy">
            <p className="jl-eyebrow">{mergedLabels.eyebrow}</p>
            <h2 className="jl-careers-title">{mergedLabels.title}</h2>
            <p className="jl-careers-subtitle">{mergedLabels.subtitle}</p>

            {showFilters ? (
              <div className="jl-careers-filters">
                <JobFilters
                  jobs={jobs}
                  value={filters}
                  onChange={setFilters}
                  labels={{
                    searchPlaceholder: mergedLabels.searchPlaceholder,
                  }}
                />
              </div>
            ) : null}

            {error ? <div className="jl-error">{error}</div> : null}

            {loading ? (
              <div className="jl-job-list" aria-busy="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="jl-job-row jl-skeleton-row" />
                ))}
              </div>
            ) : visibleJobs.length === 0 ? (
              <EmptyState
                title={mergedLabels.emptyTitle}
                description={mergedLabels.emptyDescription}
              />
            ) : (
              <div className="jl-job-list">
                {visibleJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSelect={selectJob}
                    applyLabel={mergedLabels.applyLabel}
                    remoteLabel={mergedLabels.remoteLabel}
                  />
                ))}
              </div>
            )}
          </div>

          {imageSrc ? (
            <aside className="jl-careers-media" aria-hidden={!mergedLabels.imageAlt}>
              <img
                src={imageSrc}
                alt={mergedLabels.imageAlt}
                className="jl-careers-image"
                loading="lazy"
              />
            </aside>
          ) : null}
        </section>
      )}
    </div>
  );
}
