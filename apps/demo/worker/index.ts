import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env, JobInput, JobRow } from "./types";
import { rowToJob } from "./types";

const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", cors());

app.get("/api/health", (c) =>
  c.json({ ok: true, service: "job-listings-demo" }),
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
