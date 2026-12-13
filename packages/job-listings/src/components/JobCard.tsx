import type { Job } from "../types";
import {
  formatDate,
  formatEmploymentType,
  formatWorkplaceType,
} from "../lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export interface JobCardProps {
  job: Job;
  onSelect?: (job: Job) => void;
  viewDetailsLabel?: string;
}

export function JobCard({
  job,
  onSelect,
  viewDetailsLabel = "View role",
}: JobCardProps) {
  return (
    <article
      className="jl-card jl-card-interactive"
      onClick={() => onSelect?.(job)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect?.(job);
        }
      }}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
    >
      <div className="jl-stack" style={{ gap: "0.75rem" }}>
        <div className="jl-toolbar">
          <div>
            <h3>{job.title}</h3>
            <p className="jl-meta">
              {job.company}
              {job.department ? ` · ${job.department}` : ""}
            </p>
          </div>
          {job.postedAt ? (
            <span className="jl-meta">{formatDate(job.postedAt)}</span>
          ) : null}
        </div>

        <div className="jl-wrap">
          <Badge variant="primary">{job.location}</Badge>
          <Badge>{formatEmploymentType(job.employmentType)}</Badge>
          <Badge variant="muted">{formatWorkplaceType(job.workplaceType)}</Badge>
          {job.compensation ? <Badge>{job.compensation}</Badge> : null}
        </div>

        <p className="jl-meta" style={{ margin: 0 }}>
          {job.description.slice(0, 160)}
          {job.description.length > 160 ? "…" : ""}
        </p>

        {onSelect ? (
          <div>
            <Button
              size="sm"
              variant="outline"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(job);
              }}
            >
              {viewDetailsLabel}
            </Button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
