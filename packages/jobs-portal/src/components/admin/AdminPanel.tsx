import { useMemo, useState, type ReactNode } from "react";
import type { AdminLabels, Job, JobInput } from "../../types";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { JobForm } from "./JobForm";
import { JobsTable } from "./JobsTable";

export interface AdminPanelProps {
  jobs: Job[];
  className?: string;
  labels?: AdminLabels;
  /** Optional slot for hiring tools (screening / video / calendar). */
  hiringSlot?: ReactNode;
  onCreate: (input: JobInput) => Promise<void> | void;
  onUpdate: (id: string, input: JobInput) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
  onChangeStatus: (
    id: string,
    status: Job["status"],
  ) => Promise<void> | void;
}

export function AdminPanel({
  jobs,
  className,
  labels,
  hiringSlot,
  onCreate,
  onUpdate,
  onDelete,
  onChangeStatus,
}: AdminPanelProps) {
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<Job | null>(null);
  const sortedJobs = useMemo(
    () =>
      [...jobs].sort((a, b) => {
        const left = a.updatedAt ?? a.createdAt ?? "";
        const right = b.updatedAt ?? b.createdAt ?? "";
        return right.localeCompare(left);
      }),
    [jobs],
  );

  const closeForm = () => {
    setMode("list");
    setEditing(null);
  };

  return (
    <div className={cn("jl-root", className)}>
      <div className="jl-stack">
        <div className="jl-toolbar">
          <header className="jl-header">
            <h1>{labels?.title ?? "Job admin"}</h1>
            <p>
              {labels?.subtitle ??
                "Create, publish, and manage openings for your public listings page."}
            </p>
          </header>
          {mode === "list" ? (
            <Button
              onClick={() => {
                setEditing(null);
                setMode("create");
              }}
            >
              {labels?.createLabel ?? "New job"}
            </Button>
          ) : null}
        </div>

        {mode === "list" ? (
          <>
            {hiringSlot}
            <JobsTable
              jobs={sortedJobs}
              editLabel={labels?.editLabel}
              deleteLabel={labels?.deleteLabel}
              publishLabel={labels?.publishLabel}
              unpublishLabel={labels?.unpublishLabel}
              onEdit={(job) => {
                setEditing(job);
                setMode("edit");
              }}
              onDelete={async (job) => {
                if (
                  typeof window !== "undefined" &&
                  !window.confirm(`Delete “${job.title}”?`)
                ) {
                  return;
                }
                await onDelete(job.id);
              }}
              onTogglePublish={async (job) => {
                await onChangeStatus(
                  job.id,
                  job.status === "published" ? "draft" : "published",
                );
              }}
            />
          </>
        ) : (
          <div className="jl-card">
            <h2 style={{ marginTop: 0 }}>
              {mode === "create"
                ? labels?.createLabel ?? "New job"
                : labels?.editLabel ?? "Edit job"}
            </h2>
            <JobForm
              initial={editing}
              saveLabel={labels?.saveLabel}
              cancelLabel={labels?.cancelLabel}
              onCancel={closeForm}
              onSubmit={async (input) => {
                if (mode === "edit" && editing) {
                  await onUpdate(editing.id, input);
                } else {
                  await onCreate(input);
                }
                closeForm();
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
