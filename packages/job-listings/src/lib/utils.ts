import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  DepartmentTone,
  EmploymentType,
  Job,
  JobListingsFilter,
  WorkplaceType,
} from "../types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEmploymentType(type: EmploymentType): string {
  const labels: Record<EmploymentType, string> = {
    full_time: "Full-time",
    part_time: "Part-time",
    contract: "Contract",
    internship: "Internship",
  };
  return labels[type];
}

export function formatWorkplaceType(type: WorkplaceType): string {
  const labels: Record<WorkplaceType, string> = {
    onsite: "On-site",
    remote: "Remote",
    hybrid: "Hybrid",
  };
  return labels[type];
}

export function formatDate(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function filterJobs(jobs: Job[], filters: JobListingsFilter): Job[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  const location = filters.location?.trim().toLowerCase() ?? "";

  return jobs.filter((job) => {
    if (job.status !== "published") return false;

    const haystack = [
      job.title,
      job.description,
      job.company,
      job.department,
      job.location,
      ...(job.skills ?? []),
      ...(job.tags ?? []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (query && !haystack.includes(query)) return false;
    if (location && !job.location.toLowerCase().includes(location)) return false;
    if (
      filters.employmentType &&
      filters.employmentType !== "all" &&
      job.employmentType !== filters.employmentType
    ) {
      return false;
    }
    if (
      filters.workplaceType &&
      filters.workplaceType !== "all" &&
      job.workplaceType !== filters.workplaceType
    ) {
      return false;
    }
    if (
      filters.department &&
      filters.department !== "all" &&
      job.department !== filters.department
    ) {
      return false;
    }
    return true;
  });
}

export function uniqueDepartments(jobs: Job[]): string[] {
  return Array.from(
    new Set(jobs.map((job) => job.department).filter(Boolean) as string[]),
  ).sort();
}

const TONES: DepartmentTone[] = ["blue", "pink", "green", "indigo", "orange"];

export function departmentTone(department?: string): DepartmentTone {
  if (!department) return "green";
  let hash = 0;
  for (let i = 0; i < department.length; i += 1) {
    hash = (hash + department.charCodeAt(i) * (i + 1)) % TONES.length;
  }
  return TONES[hash] ?? "green";
}

export function shortDescription(description: string, max = 110): string {
  const cleaned = description.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max).trimEnd()}…`;
}
