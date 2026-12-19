import type {
  CalendarAvailabilitySlot,
  InterviewMeeting,
  Job,
  JobInput,
  ScreeningSession,
  VideoChatSession,
} from "jobs-portal";

const ADMIN_TOKEN_KEY = "jobs-portal-admin-token";

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  admin = false,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (admin) {
    const token = getAdminToken();
    if (token) headers.set("x-admin-token", token);
  }

  const response = await fetch(path, { ...init, headers });
  const payload = (await response.json().catch(() => ({}))) as {
    data?: T;
    error?: string;
    ok?: boolean;
  };

  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }

  return (payload.data ?? payload) as T;
}

export function listPublishedJobs() {
  return request<Job[]>("/api/jobs");
}

export function listAllJobs() {
  return request<Job[]>("/api/jobs?all=1", {}, true);
}

export function createJob(input: JobInput) {
  return request<Job>(
    "/api/jobs",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    true,
  );
}

export function updateJob(id: string, input: JobInput) {
  return request<Job>(
    `/api/jobs/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
    true,
  );
}

export function changeJobStatus(id: string, status: Job["status"]) {
  return request<Job>(
    `/api/jobs/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    true,
  );
}

export function deleteJob(id: string) {
  return request<{ ok: boolean }>(
    `/api/jobs/${id}`,
    {
      method: "DELETE",
    },
    true,
  );
}

export async function verifyAdminToken(token: string) {
  const response = await fetch("/api/jobs?all=1", {
    headers: { "x-admin-token": token },
  });
  if (!response.ok) {
    throw new Error("Invalid admin token");
  }
  setAdminToken(token);
}

export function createScreening(session: ScreeningSession) {
  return request<ScreeningSession>(
    "/api/hiring/screenings",
    {
      method: "POST",
      body: JSON.stringify(session),
    },
    true,
  );
}

export function updateScreening(session: ScreeningSession) {
  return request<ScreeningSession>(`/api/hiring/screenings/${session.id}`, {
    method: "PUT",
    body: JSON.stringify(session),
  });
}

export function getScreening(id: string) {
  return request<ScreeningSession>(`/api/hiring/screenings/${id}`);
}

export function createVideoChat(session: VideoChatSession) {
  return request<VideoChatSession>(
    "/api/hiring/video-chats",
    {
      method: "POST",
      body: JSON.stringify(session),
    },
    true,
  );
}

export function updateVideoChat(session: VideoChatSession) {
  return request<VideoChatSession>(`/api/hiring/video-chats/${session.id}`, {
    method: "PUT",
    body: JSON.stringify(session),
  });
}

export function getVideoChat(id: string) {
  return request<VideoChatSession>(`/api/hiring/video-chats/${id}`);
}

export function getAvailability() {
  return request<CalendarAvailabilitySlot[]>("/api/hiring/availability");
}

export function saveAvailability(slots: CalendarAvailabilitySlot[]) {
  return request<CalendarAvailabilitySlot[]>(
    "/api/hiring/availability",
    {
      method: "PUT",
      body: JSON.stringify({ slots }),
    },
    true,
  );
}

export function listMeetings() {
  return request<InterviewMeeting[]>("/api/hiring/meetings");
}

export function bookMeeting(meeting: InterviewMeeting) {
  return request<InterviewMeeting>("/api/hiring/meetings", {
    method: "POST",
    body: JSON.stringify(meeting),
  });
}
