import type { ReactNode } from "react";
import { ArrowLeft, Clock3, MapPin } from "lucide-react";
import type { Job } from "../types";
import {
  cn,
  departmentTone,
  formatDate,
  formatEmploymentType,
  formatWorkplaceType,
} from "../lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export interface JobDetailProps {
  job: Job;
  onBack?: () => void;
  applyLabel?: string;
  backLabel?: string;
  remoteLabel?: string;
  className?: string;
  /** Optional hiring actions (screening / schedule) shown under Apply. */
  hiringActions?: ReactNode;
}

export function JobDetail({
  job,
  onBack,
  applyLabel = "Apply now",
  backLabel = "Back to openings",
  remoteLabel = "Remote",
  className,
  hiringActions,
}: JobDetailProps) {
  const applyHref = job.applyUrl || (job.applyEmail ? `mailto:${job.applyEmail}` : undefined);
  const locationLabel =
    job.workplaceType === "remote"
      ? remoteLabel
      : `${job.location} · ${formatWorkplaceType(job.workplaceType)}`;

  return (
    <article className={cn("jl-detail", className)}>
      {onBack ? (
        <Button variant="ghost" size="sm" onClick={onBack} className="jl-back">
          <ArrowLeft />
          {backLabel}
        </Button>
      ) : null}

      <div className="jl-detail-header">
        <div className="jl-detail-heading">
          <h2 className="jl-detail-title">{job.title}</h2>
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
        <p className="jl-detail-company">{job.company}</p>
      </div>

      <div className="jl-job-row-meta">
        <span className="jl-job-meta-item">
          <MapPin aria-hidden="true" />
          {locationLabel}
        </span>
        <span className="jl-job-meta-item">
          <Clock3 aria-hidden="true" />
          {formatEmploymentType(job.employmentType)}
        </span>
        {job.compensation ? (
          <span className="jl-job-meta-item">{job.compensation}</span>
        ) : null}
        {job.postedAt ? (
          <span className="jl-job-meta-item">Posted {formatDate(job.postedAt)}</span>
        ) : null}
      </div>

      {job.skills?.length || job.tags?.length ? (
        <div className="jl-chip-row">
          {job.skills?.map((skill) => (
            <Badge key={skill} variant="muted">
              {skill}
            </Badge>
          ))}
          {job.tags?.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      ) : null}

      <div className="jl-detail-body">
        {job.description.split(/\n{2,}/).map((paragraph, index) => (
          <p key={`${job.id}-p-${index}`}>{paragraph}</p>
        ))}
      </div>

      {applyHref || hiringActions ? (
        <div className="jl-detail-actions jl-actions" style={{ justifyContent: "flex-start" }}>
          {applyHref ? (
            <a
              className="jl-btn jl-btn-primary"
              href={applyHref}
              target={job.applyUrl ? "_blank" : undefined}
              rel={job.applyUrl ? "noreferrer" : undefined}
            >
              {applyLabel}
            </a>
          ) : null}
          {hiringActions}
        </div>
      ) : null}
    </article>
  );
}
