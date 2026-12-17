import { Clock3, MapPin } from "lucide-react";
import type { Job } from "../types";
import {
  cn,
  departmentTone,
  formatEmploymentType,
  formatWorkplaceType,
  shortDescription,
} from "../lib/utils";
import { Badge } from "./ui/badge";

export interface JobCardProps {
  job: Job;
  onSelect?: (job: Job) => void;
  applyLabel?: string;
  remoteLabel?: string;
  className?: string;
}

export function JobCard({
  job,
  onSelect,
  applyLabel = "Apply",
  remoteLabel = "Remote",
  className,
}: JobCardProps) {
  const locationLabel =
    job.workplaceType === "remote"
      ? remoteLabel
      : `${job.location} · ${formatWorkplaceType(job.workplaceType)}`;

  const handleActivate = () => onSelect?.(job);
  const applyHref = job.applyUrl || (job.applyEmail ? `mailto:${job.applyEmail}` : undefined);

  return (
    <article
      className={cn("jl-job-row", className)}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={handleActivate}
      onKeyDown={(event) => {
        if (!onSelect) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleActivate();
        }
      }}
    >
      <div className="jl-job-row-main">
        <div className="jl-job-row-heading">
          <h3 className="jl-job-row-title">{job.title}</h3>
          {job.department ? (
            <Badge
              variant="department"
              tone={departmentTone(job.department)}
              withDot
            >
              {job.department}
            </Badge>
          ) : null}
        </div>

        <p className="jl-job-row-summary">{shortDescription(job.description)}</p>

        <div className="jl-job-row-meta">
          <span className="jl-job-meta-item">
            <MapPin aria-hidden="true" />
            {locationLabel}
          </span>
          <span className="jl-job-meta-item">
            <Clock3 aria-hidden="true" />
            {formatEmploymentType(job.employmentType)}
          </span>
        </div>
      </div>

      {applyHref ? (
        <div className="jl-job-row-actions">
          <a
            className="jl-btn jl-btn-outline jl-btn-sm"
            href={applyHref}
            target={job.applyUrl ? "_blank" : undefined}
            rel={job.applyUrl ? "noreferrer" : undefined}
            onClick={(event) => event.stopPropagation()}
          >
            {applyLabel}
          </a>
        </div>
      ) : null}
    </article>
  );
}
