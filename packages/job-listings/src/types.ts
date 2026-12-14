export const EMPLOYMENT_TYPES = [
  "full_time",
  "part_time",
  "contract",
  "internship",
] as const;

export const WORKPLACE_TYPES = ["onsite", "remote", "hybrid"] as const;

export const JOB_STATUSES = ["draft", "published", "closed"] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type WorkplaceType = (typeof WORKPLACE_TYPES)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];

export type DepartmentTone = "blue" | "pink" | "green" | "indigo" | "orange";

export interface Job {
  id: string;
  title: string;
  description: string;
  department?: string;
  location: string;
  company: string;
  employmentType: EmploymentType;
  workplaceType: WorkplaceType;
  compensation?: string;
  skills?: string[];
  tags?: string[];
  applyUrl?: string;
  applyEmail?: string;
  status: JobStatus;
  openings?: number;
  postedAt?: string;
  closesAt?: string | null;
  updatedAt?: string;
  createdAt?: string;
}

export type JobInput = Omit<Job, "id" | "createdAt" | "updatedAt"> & {
  id?: string;
};

export interface JobListingsFilter {
  query?: string;
  location?: string;
  employmentType?: EmploymentType | "all";
  workplaceType?: WorkplaceType | "all";
  department?: string | "all";
}

export interface JobListingsLabels {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  applyLabel?: string;
  remoteLabel?: string;
  viewDetailsLabel?: string;
  backToListLabel?: string;
  imageAlt?: string;
}

export interface AdminLabels {
  title?: string;
  subtitle?: string;
  createLabel?: string;
  editLabel?: string;
  deleteLabel?: string;
  saveLabel?: string;
  cancelLabel?: string;
  publishLabel?: string;
  unpublishLabel?: string;
  emptyTitle?: string;
}
