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

/** Braintrust-style hiring: video screening, live chat, calendar */

export const SCREENING_STATUSES = [
  "scheduled",
  "in_progress",
  "completed",
  "abandoned",
] as const;

export const VIDEO_CHAT_STATUSES = [
  "waiting",
  "live",
  "ended",
] as const;

export const MEETING_STATUSES = [
  "proposed",
  "confirmed",
  "cancelled",
  "completed",
] as const;

export type ScreeningStatus = (typeof SCREENING_STATUSES)[number];
export type VideoChatStatus = (typeof VIDEO_CHAT_STATUSES)[number];
export type MeetingStatus = (typeof MEETING_STATUSES)[number];

export interface ScreeningQuestion {
  id: string;
  prompt: string;
  guidance?: string;
  timeLimitSeconds?: number;
}

export interface ScorecardCriterion {
  id: string;
  label: string;
  description?: string;
  maxScore?: number;
}

export interface ScorecardRating {
  criterionId: string;
  score: number;
  notes?: string;
}

export interface ScreeningSession {
  id: string;
  jobId?: string;
  jobTitle?: string;
  candidateName: string;
  candidateEmail?: string;
  role: "candidate" | "reviewer";
  status: ScreeningStatus;
  questions: ScreeningQuestion[];
  criteria: ScorecardCriterion[];
  ratings?: ScorecardRating[];
  overallNotes?: string;
  startedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ScreeningSessionInput = Omit<
  ScreeningSession,
  "id" | "createdAt" | "updatedAt" | "startedAt" | "completedAt"
> & {
  id?: string;
  startedAt?: string | null;
  completedAt?: string | null;
};

export interface VideoChatParticipant {
  id: string;
  name: string;
  role: "candidate" | "recruiter" | "guest";
}

export interface VideoChatSession {
  id: string;
  jobId?: string;
  jobTitle?: string;
  title: string;
  status: VideoChatStatus;
  participants: VideoChatParticipant[];
  joinCode?: string;
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type VideoChatSessionInput = Omit<
  VideoChatSession,
  "id" | "createdAt" | "updatedAt" | "startedAt" | "endedAt"
> & {
  id?: string;
  startedAt?: string | null;
  endedAt?: string | null;
};

export interface CalendarAvailabilitySlot {
  id: string;
  start: string;
  end: string;
  timezone: string;
  capacity?: number;
  bookedCount?: number;
}

export interface InterviewMeeting {
  id: string;
  jobId?: string;
  jobTitle?: string;
  candidateName: string;
  candidateEmail?: string;
  interviewerName?: string;
  title: string;
  status: MeetingStatus;
  slotStart: string;
  slotEnd: string;
  timezone: string;
  location?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type InterviewMeetingInput = Omit<
  InterviewMeeting,
  "id" | "createdAt" | "updatedAt"
> & {
  id?: string;
};

export interface HiringLabels {
  screeningTitle?: string;
  videoChatTitle?: string;
  calendarTitle?: string;
  startScreeningLabel?: string;
  joinCallLabel?: string;
  scheduleLabel?: string;
}
