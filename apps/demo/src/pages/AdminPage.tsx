import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { AdminPanel, type Job, type JobInput } from "jobs-portal";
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
          Manage draft and published roles. Open the hiring workspace for video
          screening, live chat, and calendar setup.
        </p>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "0.9rem" }}>
          <Link className="demo-link-btn" to="/hiring">
            Open hiring workspace
          </Link>
          <button
            type="button"
            onClick={() => {
              clearAdminToken();
              setToken(null);
            }}
            style={{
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
        </div>
      </section>

      {loading ? <div className="demo-loading">Loading admin data…</div> : null}
      {error ? <div className="demo-error">{error}</div> : null}

      {!loading && !error ? (
        <div className="demo-panel">
          <AdminPanel
            jobs={jobs}
            hiringSlot={
              <div className="jl-card" style={{ marginBottom: "0.25rem" }}>
                <strong>Hiring features enabled</strong>
                <p className="jl-meta" style={{ margin: "0.35rem 0 0.75rem" }}>
                  Video screening, live video chat, and meeting calendar live under{" "}
                  <Link to="/hiring">/hiring</Link>.
                </p>
                <Link className="jl-btn jl-btn-secondary" to="/hiring">
                  Launch hiring workspace
                </Link>
              </div>
            }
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
