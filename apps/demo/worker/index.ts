import { Hono } from "hono";
import { cors } from "hono/cors";
import type {
  CalendarAvailabilitySlot,
  InterviewMeeting,
  ScreeningSession,
  VideoChatSession,
} from "jobs-portal";
import type { Env, JobInput, JobRow } from "./types";
import { rowToJob } from "./types";
import {
  buildDemoAvailability,
  getAvailability,
  getScreening,
  getVideoChat,
  listMeetings,
  listScreenings,
  listVideoChats,
  saveAvailability,
  upsertMeeting,
  upsertScreening,
  upsertVideoChat,
} from "./hiring";

const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", cors());

app.get("/api/health", (c) =>
  c.json({ ok: true, service: "jobs-portal-demo" }),
);

app.get("/api/jobs", async (c) => {
  const status = c.req.query("status");
  const includeAll = c.req.query("all") === "1";
  const authorized = isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN);

  let query = "SELECT * FROM jobs";
  const params: string[] = [];

  if (includeAll) {
    if (!authorized) {
      return c.json({ error: "Unauthorized" }, 401);
    }
  } else if (status) {
    query += " WHERE status = ?";
    params.push(status);
  } else {
    query += " WHERE status = 'published'";
  }

  query += " ORDER BY datetime(updated_at) DESC";

  const statement = c.env.DB.prepare(query);
  const result = await (params.length
    ? statement.bind(...params)
    : statement
  ).all<JobRow>();

  return c.json({
    data: (result.results ?? []).map(rowToJob),
  });
});

app.get("/api/jobs/:id", async (c) => {
  const id = c.req.param("id");
  const row = await c.env.DB.prepare("SELECT * FROM jobs WHERE id = ?")
    .bind(id)
    .first<JobRow>();

  if (!row) {
    return c.json({ error: "Job not found" }, 404);
  }

  const authorized = isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN);
  if (row.status !== "published" && !authorized) {
    return c.json({ error: "Job not found" }, 404);
  }

  return c.json({ data: rowToJob(row) });
});

app.post("/api/jobs", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const body = await c.req.json<JobInput>();
  const validationError = validateJobInput(body);
  if (validationError) {
    return c.json({ error: validationError }, 400);
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const status = body.status ?? "draft";
  const postedAt = status === "published" ? now : null;

  await c.env.DB.prepare(
    `INSERT INTO jobs (
      id, title, description, department, location, company,
      employment_type, workplace_type, compensation, skills, tags,
      apply_url, apply_email, status, openings, posted_at, closes_at,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      body.title.trim(),
      body.description.trim(),
      body.department?.trim() || null,
      body.location.trim(),
      body.company.trim(),
      body.employmentType,
      body.workplaceType,
      body.compensation?.trim() || null,
      JSON.stringify(body.skills ?? []),
      JSON.stringify(body.tags ?? []),
      body.applyUrl?.trim() || null,
      body.applyEmail?.trim() || null,
      status,
      body.openings ?? 1,
      postedAt,
      body.closesAt ?? null,
      now,
      now,
    )
    .run();

  const created = await c.env.DB.prepare("SELECT * FROM jobs WHERE id = ?")
    .bind(id)
    .first<JobRow>();

  return c.json({ data: created ? rowToJob(created) : null }, 201);
});

app.put("/api/jobs/:id", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const id = c.req.param("id");
  const existing = await c.env.DB.prepare("SELECT * FROM jobs WHERE id = ?")
    .bind(id)
    .first<JobRow>();

  if (!existing) {
    return c.json({ error: "Job not found" }, 404);
  }

  const body = await c.req.json<JobInput>();
  const validationError = validateJobInput(body);
  if (validationError) {
    return c.json({ error: validationError }, 400);
  }

  const now = new Date().toISOString();
  const status = body.status ?? existing.status;
  const postedAt =
    status === "published"
      ? existing.posted_at ?? now
      : existing.posted_at;

  await c.env.DB.prepare(
    `UPDATE jobs SET
      title = ?, description = ?, department = ?, location = ?, company = ?,
      employment_type = ?, workplace_type = ?, compensation = ?, skills = ?, tags = ?,
      apply_url = ?, apply_email = ?, status = ?, openings = ?, posted_at = ?,
      closes_at = ?, updated_at = ?
    WHERE id = ?`,
  )
    .bind(
      body.title.trim(),
      body.description.trim(),
      body.department?.trim() || null,
      body.location.trim(),
      body.company.trim(),
      body.employmentType,
      body.workplaceType,
      body.compensation?.trim() || null,
      JSON.stringify(body.skills ?? []),
      JSON.stringify(body.tags ?? []),
      body.applyUrl?.trim() || null,
      body.applyEmail?.trim() || null,
      status,
      body.openings ?? 1,
      postedAt,
      body.closesAt ?? null,
      now,
      id,
    )
    .run();

  const updated = await c.env.DB.prepare("SELECT * FROM jobs WHERE id = ?")
    .bind(id)
    .first<JobRow>();

  return c.json({ data: updated ? rowToJob(updated) : null });
});

app.patch("/api/jobs/:id/status", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const id = c.req.param("id");
  const body = await c.req.json<{ status?: string }>();
  if (!body.status || !["draft", "published", "closed"].includes(body.status)) {
    return c.json({ error: "Invalid status" }, 400);
  }

  const existing = await c.env.DB.prepare("SELECT * FROM jobs WHERE id = ?")
    .bind(id)
    .first<JobRow>();

  if (!existing) {
    return c.json({ error: "Job not found" }, 404);
  }

  const now = new Date().toISOString();
  const postedAt =
    body.status === "published" ? existing.posted_at ?? now : existing.posted_at;

  await c.env.DB.prepare(
    "UPDATE jobs SET status = ?, posted_at = ?, updated_at = ? WHERE id = ?",
  )
    .bind(body.status, postedAt, now, id)
    .run();

  const updated = await c.env.DB.prepare("SELECT * FROM jobs WHERE id = ?")
    .bind(id)
    .first<JobRow>();

  return c.json({ data: updated ? rowToJob(updated) : null });
});

app.delete("/api/jobs/:id", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const id = c.req.param("id");
  const result = await c.env.DB.prepare("DELETE FROM jobs WHERE id = ?")
    .bind(id)
    .run();

  if (!result.meta.changes) {
    return c.json({ error: "Job not found" }, 404);
  }

  return c.json({ ok: true });
});

/* Hiring API stubs — screening, live video chat, meeting calendar */

app.get("/api/hiring/screenings", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  return c.json({ data: await listScreenings(c) });
});

app.get("/api/hiring/screenings/:id", async (c) => {
  const session = await getScreening(c, c.req.param("id"));
  if (!session) return c.json({ error: "Screening not found" }, 404);
  return c.json({ data: session });
});

app.post("/api/hiring/screenings", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const body = await c.req.json<ScreeningSession>();
  if (!body?.id || !body?.candidateName) {
    return c.json({ error: "id and candidateName are required" }, 400);
  }
  return c.json({ data: await upsertScreening(c, body) }, 201);
});

app.put("/api/hiring/screenings/:id", async (c) => {
  const body = await c.req.json<ScreeningSession>();
  const id = c.req.param("id");
  return c.json({
    data: await upsertScreening(c, { ...body, id }),
  });
});

app.get("/api/hiring/video-chats", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  return c.json({ data: await listVideoChats(c) });
});

app.get("/api/hiring/video-chats/:id", async (c) => {
  const session = await getVideoChat(c, c.req.param("id"));
  if (!session) return c.json({ error: "Video chat not found" }, 404);
  return c.json({ data: session });
});

app.post("/api/hiring/video-chats", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const body = await c.req.json<VideoChatSession>();
  if (!body?.id || !body?.title) {
    return c.json({ error: "id and title are required" }, 400);
  }
  return c.json({ data: await upsertVideoChat(c, body) }, 201);
});

app.put("/api/hiring/video-chats/:id", async (c) => {
  const body = await c.req.json<VideoChatSession>();
  const id = c.req.param("id");
  return c.json({
    data: await upsertVideoChat(c, { ...body, id }),
  });
});

app.get("/api/hiring/availability", async (c) => {
  const stored = await getAvailability(c);
  return c.json({ data: stored ?? buildDemoAvailability() });
});

app.put("/api/hiring/availability", async (c) => {
  if (!isAuthorized(c.req.header("x-admin-token"), c.env.ADMIN_TOKEN)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const body = await c.req.json<{ slots?: CalendarAvailabilitySlot[] }>();
  if (!Array.isArray(body.slots)) {
    return c.json({ error: "slots array is required" }, 400);
  }
  return c.json({ data: await saveAvailability(c, body.slots) });
});

app.get("/api/hiring/meetings", async (c) => {
  return c.json({ data: await listMeetings(c) });
});

app.post("/api/hiring/meetings", async (c) => {
  const body = await c.req.json<InterviewMeeting>();
  if (!body?.candidateName || !body?.slotStart || !body?.slotEnd) {
    return c.json(
      { error: "candidateName, slotStart, and slotEnd are required" },
      400,
    );
  }
  const meeting: InterviewMeeting = {
    ...body,
    id: body.id || crypto.randomUUID(),
    title: body.title || "Interview",
    status: body.status || "confirmed",
    timezone:
      body.timezone ||
      Intl.DateTimeFormat().resolvedOptions().timeZone ||
      "UTC",
    createdAt: body.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const saved = await upsertMeeting(c, meeting);
  const slots = (await getAvailability(c)) ?? buildDemoAvailability();
  const nextSlots = slots.map((slot) =>
    slot.start === saved.slotStart && slot.end === saved.slotEnd
      ? { ...slot, bookedCount: (slot.bookedCount ?? 0) + 1 }
      : slot,
  );
  await saveAvailability(c, nextSlots);
  return c.json({ data: saved }, 201);
});

app.patch("/api/hiring/meetings/:id", async (c) => {
  const meetings = await listMeetings(c);
  const existing = meetings.find((item) => item.id === c.req.param("id"));
  if (!existing) return c.json({ error: "Meeting not found" }, 404);
  const body = await c.req.json<Partial<InterviewMeeting>>();
  return c.json({
    data: await upsertMeeting(c, {
      ...existing,
      ...body,
      id: existing.id,
      updatedAt: new Date().toISOString(),
    }),
  });
});

app.all("/api/*", (c) => c.json({ error: "Not found" }, 404));

export default {
  fetch(request, env, ctx) {
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;

function isAuthorized(token: string | undefined, expected: string) {
  if (!token || !expected) return false;
  return timingSafeEqual(token, expected);
}

function timingSafeEqual(a: string, b: string) {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) {
    return false;
  }
  let result = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    result |= aBytes[i]! ^ bBytes[i]!;
  }
  return result === 0;
}

function validateJobInput(body: JobInput): string | null {
  if (!body?.title?.trim()) return "title is required";
  if (!body?.description?.trim()) return "description is required";
  if (!body?.location?.trim()) return "location is required";
  if (!body?.company?.trim()) return "company is required";
  if (!body?.employmentType) return "employmentType is required";
  if (!body?.workplaceType) return "workplaceType is required";
  return null;
}
