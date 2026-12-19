import type { Job } from "../../types";
import {
  formatDate,
  formatEmploymentType,
  formatWorkplaceType,
} from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

export interface JobsTableProps {
  jobs: Job[];
  onEdit: (job: Job) => void;
  onDelete: (job: Job) => void;
  onTogglePublish: (job: Job) => void;
  editLabel?: string;
  deleteLabel?: string;
  publishLabel?: string;
  unpublishLabel?: string;
}

export function JobsTable({
  jobs,
  onEdit,
  onDelete,
  onTogglePublish,
  editLabel = "Edit",
  deleteLabel = "Delete",
  publishLabel = "Publish",
  unpublishLabel = "Unpublish",
}: JobsTableProps) {
  if (jobs.length === 0) {
    return (
      <div className="jl-empty">
        <h3>No jobs yet</h3>
        <p>Create your first opening to populate the public listings page.</p>
      </div>
    );
  }

  return (
    <div className="jl-table-wrap">
      <table className="jl-table">
        <thead>
          <tr>
            <th>Role</th>
            <th>Location</th>
            <th>Type</th>
            <th>Status</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <div style={{ fontWeight: 600 }}>{job.title}</div>
                <div className="jl-meta">
                  {job.company}
                  {job.department ? ` · ${job.department}` : ""}
                </div>
              </td>
              <td>{job.location}</td>
              <td>
                {formatEmploymentType(job.employmentType)}
                <div className="jl-meta">
                  {formatWorkplaceType(job.workplaceType)}
                </div>
              </td>
              <td>
                <Badge variant={job.status}>{job.status}</Badge>
              </td>
              <td className="jl-meta">
                {formatDate(job.updatedAt ?? job.createdAt ?? job.postedAt)}
              </td>
              <td>
                <div className="jl-wrap">
                  <Button size="sm" variant="outline" onClick={() => onEdit(job)}>
                    {editLabel}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onTogglePublish(job)}
                  >
                    {job.status === "published" ? unpublishLabel : publishLabel}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => onDelete(job)}
                  >
                    {deleteLabel}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
