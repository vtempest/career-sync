import type { Job, JobListingsLabels } from "../types";
import {
  formatDate,
  formatEmploymentType,
  formatWorkplaceType,
} from "../lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export interface JobDetailProps {
  job: Job;
  labels?: JobListingsLabels;
  onBack?: () => void;
  onApply?: (job: Job) => void;
}

export function JobDetail({ job, labels, onBack, onApply }: JobDetailProps) {
  const applyHref =
    job.applyUrl ||
    (job.applyEmail
      ? `mailto:${job.applyEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`
      : undefined);

  return (
    <div className="jl-detail jl-stack">
      {onBack ? (
        <div>
          <Button variant="ghost" size="sm" onClick={onBack}>
            ← {labels?.backToListLabel ?? "Back to listings"}
          </Button>
        </div>
      ) : null}

      <div className="jl-card jl-stack">
        <div className="jl-toolbar">
          <div>
            <h2>{job.title}</h2>
            <p className="jl-meta">
              {job.company}
              {job.department ? ` · ${job.department}` : ""}
            </p>
          </div>
          {applyHref || onApply ? (
            <Button
              onClick={() => {
                onApply?.(job);
                if (applyHref) {
                  window.open(applyHref, "_blank", "noopener,noreferrer");
                }
              }}
            >
              {labels?.applyLabel ?? "Apply"}
            </Button>
          ) : null}
        </div>

        <div className="jl-wrap">
          <Badge variant="primary">{job.location}</Badge>
          <Badge>{formatEmploymentType(job.employmentType)}</Badge>
          <Badge variant="muted">{formatWorkplaceType(job.workplaceType)}</Badge>
          {job.compensation ? <Badge>{job.compensation}</Badge> : null}
          {job.openings ? (
            <Badge>
              {job.openings} {job.openings === 1 ? "opening" : "openings"}
            </Badge>
          ) : null}
        </div>

        <div className="jl-meta">
          {job.postedAt ? `Posted ${formatDate(job.postedAt)}` : null}
          {job.closesAt ? ` · Closes ${formatDate(job.closesAt)}` : null}
        </div>

        {(job.skills?.length || job.tags?.length) ? (
          <div className="jl-wrap">
            {(job.skills ?? []).map((skill) => (
              <Badge key={`skill-${skill}`} variant="muted">
                {skill}
              </Badge>
            ))}
            {(job.tags ?? []).map((tag) => (
              <Badge key={`tag-${tag}`}>{tag}</Badge>
            ))}
          </div>
        ) : null}

        <div className="jl-detail-body">{job.description}</div>

        {!applyHref && !onApply ? (
          <p className="jl-meta" style={{ margin: 0 }}>
            Application details are not configured for this role yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
