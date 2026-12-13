import type {
  EmploymentType,
  Job,
  JobInput,
  JobStatus,
  WorkplaceType,
} from "job-listings";

export type { EmploymentType, Job, JobInput, JobStatus, WorkplaceType };

export interface Env {
  DB: D1Database;
  ADMIN_TOKEN: string;
}

export interface JobRow {
  id: string;
  title: string;
  description: string;
  department: string | null;
  location: string;
  company: string;
  employment_type: string;
  workplace_type: string;
  compensation: string | null;
  skills: string;
  tags: string;
  apply_url: string | null;
  apply_email: string | null;
  status: string;
  openings: number;
  posted_at: string | null;
  closes_at: string | null;
  created_at: string;
  updated_at: string;
}

export function rowToJob(row: JobRow): Job {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    department: row.department ?? undefined,
    location: row.location,
    company: row.company,
    employmentType: row.employment_type as EmploymentType,
    workplaceType: row.workplace_type as WorkplaceType,
    compensation: row.compensation ?? undefined,
    skills: safeJsonArray(row.skills),
    tags: safeJsonArray(row.tags),
    applyUrl: row.apply_url ?? undefined,
    applyEmail: row.apply_email ?? undefined,
    status: row.status as JobStatus,
    openings: row.openings,
    postedAt: row.posted_at ?? undefined,
    closesAt: row.closes_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function safeJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}
