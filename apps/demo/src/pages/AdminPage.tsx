import { type FormEvent, useCallback, useEffect, useState } from "react";
import { AdminPanel, type Job, type JobInput } from "job-listings";
import {
  changeJobStatus,
  clearAdminToken,
  createJob,
  deleteJob,
  getAdminToken,
  listAllJobs,
  updateJob,
  verifyAdminToken,
} from "../lib/api";

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(() => getAdminToken());
  const [tokenInput, setTokenInput] = useState("demo-admin");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(Boolean(getAdminToken()));
  const [error, setError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllJobs();
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
      clearAdminToken();
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void refresh();
    }
  }, [token, refresh]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setAuthError(null);
    try {
      await verifyAdminToken(tokenInput.trim());
      setToken(tokenInput.trim());
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    }
  }

  if (!token) {
    return (
      <div className="demo-admin-gate">
        <h2>Admin access</h2>
        <p>
          Enter the demo admin token to manage listings. Default:{" "}
          <code>demo-admin</code>
        </p>
        <form onSubmit={handleLogin}>
          <input
            value={tokenInput}
            onChange={(event) => setTokenInput(event.target.value)}
            placeholder="Admin token"
            autoComplete="off"
          />
          <button type="submit">Open admin panel</button>
        </form>
        {authError ? <div className="demo-error">{authError}</div> : null}
      </div>
    );
  }

  return (
    <div>
      <section className="demo-hero">
        <h1>Admin panel</h1>
        <p>
          Manage draft and published roles. Changes persist in the Workers D1
          database for this demo.
        </p>
        <button
          type="button"
          onClick={() => {
            clearAdminToken();
            setToken(null);
          }}
          style={{
            marginTop: "0.9rem",
            border: "1px solid var(--line)",
            background: "white",
            borderRadius: "999px",
            padding: "0.4rem 0.8rem",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Sign out
        </button>
      </section>

      {loading ? <div className="demo-loading">Loading admin data…</div> : null}
      {error ? <div className="demo-error">{error}</div> : null}

      {!loading && !error ? (
        <div className="demo-panel">
          <AdminPanel
            jobs={jobs}
            onCreate={async (input: JobInput) => {
              await createJob(input);
              await refresh();
            }}
            onUpdate={async (id, input) => {
              await updateJob(id, input);
              await refresh();
            }}
            onDelete={async (id) => {
              await deleteJob(id);
              await refresh();
            }}
            onChangeStatus={async (id, status) => {
              await changeJobStatus(id, status);
              await refresh();
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
