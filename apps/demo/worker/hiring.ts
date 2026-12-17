import type {
  CalendarAvailabilitySlot,
  InterviewMeeting,
  ScreeningSession,
  VideoChatSession,
} from "jobs-portal";
import type { Context } from "hono";
import type { Env } from "./types";

type AppContext = Context<{ Bindings: Env }>;

/** Worker-local helper so the API does not import the React package runtime. */
export function buildDemoAvailability(
  fromDate = new Date(),
  days = 5,
): CalendarAvailabilitySlot[] {
  const slots: CalendarAvailabilitySlot[] = [];
  const base = new Date(fromDate);
  base.setHours(0, 0, 0, 0);

  for (let day = 0; day < days; day += 1) {
    const dayDate = new Date(base);
    dayDate.setDate(base.getDate() + day);
    if (dayDate.getDay() === 0 || dayDate.getDay() === 6) continue;

    for (const hour of [10, 13, 15]) {
      const start = new Date(dayDate);
      start.setHours(hour, 0, 0, 0);
      const end = new Date(start);
      end.setMinutes(45);
      slots.push({
        id: `slot-${start.toISOString()}`,
        start: start.toISOString(),
        end: end.toISOString(),
        timezone: "UTC",
        capacity: 1,
        bookedCount: 0,
      });
    }
  }

  return slots;
}

export async function listScreenings(c: AppContext) {
  const rows = await c.env.DB.prepare(
    "SELECT payload FROM screening_sessions ORDER BY datetime(updated_at) DESC",
  ).all<{ payload: string }>();
  return (rows.results ?? []).map((row) => JSON.parse(row.payload) as ScreeningSession);
}

export async function getScreening(c: AppContext, id: string) {
  const row = await c.env.DB.prepare(
    "SELECT payload FROM screening_sessions WHERE id = ?",
  )
    .bind(id)
    .first<{ payload: string }>();
  return row ? (JSON.parse(row.payload) as ScreeningSession) : null;
}

export async function upsertScreening(c: AppContext, session: ScreeningSession) {
  const now = new Date().toISOString();
  const existing = await getScreening(c, session.id);
  const payload = JSON.stringify({
    ...session,
    createdAt: existing?.createdAt ?? session.createdAt ?? now,
    updatedAt: now,
  });

  if (existing) {
    await c.env.DB.prepare(
      "UPDATE screening_sessions SET payload = ?, updated_at = ? WHERE id = ?",
    )
      .bind(payload, now, session.id)
      .run();
  } else {
    await c.env.DB.prepare(
      "INSERT INTO screening_sessions (id, payload, created_at, updated_at) VALUES (?, ?, ?, ?)",
    )
      .bind(session.id, payload, now, now)
      .run();
  }

  return JSON.parse(payload) as ScreeningSession;
}

export async function listVideoChats(c: AppContext) {
  const rows = await c.env.DB.prepare(
    "SELECT payload FROM video_chat_sessions ORDER BY datetime(updated_at) DESC",
  ).all<{ payload: string }>();
  return (rows.results ?? []).map((row) => JSON.parse(row.payload) as VideoChatSession);
}

export async function getVideoChat(c: AppContext, id: string) {
  const row = await c.env.DB.prepare(
    "SELECT payload FROM video_chat_sessions WHERE id = ?",
  )
    .bind(id)
    .first<{ payload: string }>();
  return row ? (JSON.parse(row.payload) as VideoChatSession) : null;
}

export async function upsertVideoChat(c: AppContext, session: VideoChatSession) {
  const now = new Date().toISOString();
  const existing = await getVideoChat(c, session.id);
  const payload = JSON.stringify({
    ...session,
    createdAt: existing?.createdAt ?? session.createdAt ?? now,
    updatedAt: now,
  });

  if (existing) {
    await c.env.DB.prepare(
      "UPDATE video_chat_sessions SET payload = ?, updated_at = ? WHERE id = ?",
    )
      .bind(payload, now, session.id)
      .run();
  } else {
    await c.env.DB.prepare(
      "INSERT INTO video_chat_sessions (id, payload, created_at, updated_at) VALUES (?, ?, ?, ?)",
    )
      .bind(session.id, payload, now, now)
      .run();
  }

  return JSON.parse(payload) as VideoChatSession;
}

export async function getAvailability(c: AppContext) {
  const row = await c.env.DB.prepare(
    "SELECT payload FROM calendar_availability WHERE id = ?",
  )
    .bind("default")
    .first<{ payload: string }>();
  return row
    ? (JSON.parse(row.payload) as CalendarAvailabilitySlot[])
    : null;
}

export async function saveAvailability(
  c: AppContext,
  slots: CalendarAvailabilitySlot[],
) {
  const now = new Date().toISOString();
  const payload = JSON.stringify(slots);
  const existing = await getAvailability(c);
  if (existing) {
    await c.env.DB.prepare(
      "UPDATE calendar_availability SET payload = ?, updated_at = ? WHERE id = ?",
    )
      .bind(payload, now, "default")
      .run();
  } else {
    await c.env.DB.prepare(
      "INSERT INTO calendar_availability (id, payload, updated_at) VALUES (?, ?, ?)",
    )
      .bind("default", payload, now)
      .run();
  }
  return slots;
}

export async function listMeetings(c: AppContext) {
  const rows = await c.env.DB.prepare(
    "SELECT payload FROM interview_meetings ORDER BY datetime(updated_at) DESC",
  ).all<{ payload: string }>();
  return (rows.results ?? []).map((row) => JSON.parse(row.payload) as InterviewMeeting);
}

export async function upsertMeeting(c: AppContext, meeting: InterviewMeeting) {
  const now = new Date().toISOString();
  const row = await c.env.DB.prepare(
    "SELECT payload FROM interview_meetings WHERE id = ?",
  )
    .bind(meeting.id)
    .first<{ payload: string }>();
  const existing = row
    ? (JSON.parse(row.payload) as InterviewMeeting)
    : null;
  const payload = JSON.stringify({
    ...meeting,
    createdAt: existing?.createdAt ?? meeting.createdAt ?? now,
    updatedAt: now,
  });

  if (existing) {
    await c.env.DB.prepare(
      "UPDATE interview_meetings SET payload = ?, updated_at = ? WHERE id = ?",
    )
      .bind(payload, now, meeting.id)
      .run();
  } else {
    await c.env.DB.prepare(
      "INSERT INTO interview_meetings (id, payload, created_at, updated_at) VALUES (?, ?, ?, ?)",
    )
      .bind(meeting.id, payload, now, now)
      .run();
  }

  return JSON.parse(payload) as InterviewMeeting;
}
