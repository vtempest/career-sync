import { useState } from "react";
import type { Job, JobInput, JobStatus } from "../../types";
import {
  EMPLOYMENT_TYPES,
  JOB_STATUSES,
  WORKPLACE_TYPES,
} from "../../types";
import {
  formatEmploymentType,
  formatWorkplaceType,
} from "../../lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";

const emptyJob = (): JobInput => ({
  title: "",
  description: "",
  department: "",
  location: "",
  company: "",
  employmentType: "full_time",
  workplaceType: "hybrid",
  compensation: "",
  skills: [],
  tags: [],
  applyUrl: "",
  applyEmail: "",
  status: "draft",
  openings: 1,
  closesAt: null,
});

export interface JobFormProps {
  initial?: Job | null;
  onSubmit: (input: JobInput) => Promise<void> | void;
  onCancel: () => void;
  saveLabel?: string;
  cancelLabel?: string;
}

export function JobForm({
  initial,
  onSubmit,
  onCancel,
  saveLabel = "Save job",
  cancelLabel = "Cancel",
}: JobFormProps) {
  const [form, setForm] = useState<JobInput>(() =>
    initial
      ? {
          ...emptyJob(),
          ...initial,
          skills: initial.skills ?? [],
          tags: initial.tags ?? [],
        }
      : emptyJob(),
  );
  const [skillsText, setSkillsText] = useState(
    (initial?.skills ?? []).join(", "),
  );
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof JobInput>(key: K, value: JobInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <form
      className="jl-stack"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        if (!form.title.trim() || !form.description.trim() || !form.company.trim() || !form.location.trim()) {
          setError("Title, company, location, and description are required.");
          return;
        }
        setSaving(true);
        try {
          await onSubmit({
            ...form,
            title: form.title.trim(),
            company: form.company.trim(),
            location: form.location.trim(),
            description: form.description.trim(),
            department: form.department?.trim() || undefined,
            compensation: form.compensation?.trim() || undefined,
            applyUrl: form.applyUrl?.trim() || undefined,
            applyEmail: form.applyEmail?.trim() || undefined,
            skills: skillsText
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean),
            tags: tagsText
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean),
            openings: Number(form.openings) || 1,
          });
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to save job");
        } finally {
          setSaving(false);
        }
      }}
    >
      <div className="jl-grid jl-grid-2">
        <div className="jl-field">
          <Label htmlFor="job-title">Title</Label>
          <Input
            id="job-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            required
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-company">Company</Label>
          <Input
            id="job-company"
            value={form.company}
            onChange={(event) => update("company", event.target.value)}
            required
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-department">Department</Label>
          <Input
            id="job-department"
            value={form.department ?? ""}
            onChange={(event) => update("department", event.target.value)}
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-location">Location</Label>
          <Input
            id="job-location"
            value={form.location}
            onChange={(event) => update("location", event.target.value)}
            required
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-employment">Employment type</Label>
          <Select
            id="job-employment"
            value={form.employmentType}
            onChange={(event) =>
              update("employmentType", event.target.value as JobInput["employmentType"])
            }
          >
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {formatEmploymentType(type)}
              </option>
            ))}
          </Select>
        </div>
        <div className="jl-field">
          <Label htmlFor="job-workplace">Workplace</Label>
          <Select
            id="job-workplace"
            value={form.workplaceType}
            onChange={(event) =>
              update("workplaceType", event.target.value as JobInput["workplaceType"])
            }
          >
            {WORKPLACE_TYPES.map((type) => (
              <option key={type} value={type}>
                {formatWorkplaceType(type)}
              </option>
            ))}
          </Select>
        </div>
        <div className="jl-field">
          <Label htmlFor="job-compensation">Compensation</Label>
          <Input
            id="job-compensation"
            value={form.compensation ?? ""}
            placeholder="$120k – $150k"
            onChange={(event) => update("compensation", event.target.value)}
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-openings">Openings</Label>
          <Input
            id="job-openings"
            type="number"
            min={1}
            value={form.openings ?? 1}
            onChange={(event) => update("openings", Number(event.target.value))}
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-apply-url">Apply URL</Label>
          <Input
            id="job-apply-url"
            value={form.applyUrl ?? ""}
            placeholder="https://..."
            onChange={(event) => update("applyUrl", event.target.value)}
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-apply-email">Apply email</Label>
          <Input
            id="job-apply-email"
            type="email"
            value={form.applyEmail ?? ""}
            placeholder="jobs@example.com"
            onChange={(event) => update("applyEmail", event.target.value)}
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-status">Status</Label>
          <Select
            id="job-status"
            value={form.status}
            onChange={(event) => update("status", event.target.value as JobStatus)}
          >
            {JOB_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </div>
        <div className="jl-field">
          <Label htmlFor="job-closes">Closes at</Label>
          <Input
            id="job-closes"
            type="date"
            value={form.closesAt ? form.closesAt.slice(0, 10) : ""}
            onChange={(event) =>
              update(
                "closesAt",
                event.target.value
                  ? new Date(event.target.value).toISOString()
                  : null,
              )
            }
          />
        </div>
      </div>

      <div className="jl-field">
        <Label htmlFor="job-description">Description</Label>
        <Textarea
          id="job-description"
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
          required
        />
      </div>

      <div className="jl-grid jl-grid-2">
        <div className="jl-field">
          <Label htmlFor="job-skills">Skills (comma-separated)</Label>
          <Input
            id="job-skills"
            value={skillsText}
            onChange={(event) => setSkillsText(event.target.value)}
          />
        </div>
        <div className="jl-field">
          <Label htmlFor="job-tags">Tags (comma-separated)</Label>
          <Input
            id="job-tags"
            value={tagsText}
            onChange={(event) => setTagsText(event.target.value)}
          />
        </div>
      </div>

      {error ? <p className="jl-meta" style={{ color: "var(--jl-destructive)" }}>{error}</p> : null}

      <div className="jl-actions">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          {cancelLabel}
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : saveLabel}
        </Button>
      </div>
    </form>
  );
}
