import { LoadingState } from "components/shared/loading-state/LoadingState";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "helpers/api";
import { loadJobPreferences } from "helpers/job-preferences/jobPreferences.storage";
import styles from "pages/Flow.module.css";
type Run = {
  id: string;
  status: string;
  result_count: number | null;
  failure: string | null;
  created_at: string;
  live: boolean;
};
type Config = {
  sources: string[];
  frequency: string;
  timezone: string;
  scheduled: boolean;
};
export function JobDiscoveryPanel() {
  type Results = {
    total: number;
    items: {
      id: string;
      title: string;
      company: string;
      location: string;
      titleFit: number;
    }[];
  };
  const [results, show] = useState<Results>();
  const [config, set] = useState<Config>();
  const [runs, history] = useState<Run[]>([]);
  const [message, notice] = useState("");
  const [busy, lock] = useState(false);
  const { preferences: prefs } = loadJobPreferences();
  const active = runs.filter(r => ["queued", "running"].includes(r.status));
  const polling = active.length > 0;
  const latest = runs[0]?.id + "-" + runs[0]?.status;
  useEffect(() => {
    let current = true;
    api<Results>("opportunities?preferred=true&limit=5")
      .then(data => {
        if (current) show(data);
      })
      .catch(e => {
        if (current) notice(String(e));
      });
    return () => {
      current = false;
    };
  }, [latest]);
  useEffect(() => {
    let live = true;
    const refresh = () =>
      api<Run[]>("discovery/runs")
        .then(data => {
          if (live) {
            history(data);
            if (data[0]?.status === "completed")
              notice(old =>
                old.startsWith("Run queued") ? "Refresh completed." : old,
              );
          }
        })
        .catch(e => notice(String(e)));
    void refresh();
    const timer = setInterval(refresh, polling ? 3000 : 30000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [polling]);
  useEffect(() => {
    api<Config>("discovery/sources")
      .then(c =>
        set({
          ...c,
          timezone: c.scheduled
            ? c.timezone
            : Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      )
      .catch(e => notice(String(e)));
  }, []);
  async function submit(start: boolean) {
    lock(true);
    try {
      await api("discovery/sources", "PUT", config);
      if (start) await api("discovery/runs", "POST");
      history(await api<Run[]>("discovery/runs"));
      notice(start ? "Run queued. You can close this page." : "Sources saved.");
    } catch (e) {
      notice(String(e));
    } finally {
      lock(false);
    }
  }
  return (
    <div className={styles.page}>
      <h1>Job discovery</h1>
      <p>
        Refresh the shared catalog, then use your private preferences to sort
        jobs. Your profile stays on this server.
      </p>
      <section>
        <h2>Jobs for your preferences</h2>
        {!prefs.jobTitles.length ? (
          <Link to="/app/preferences">Save a job title to find matches</Link>
        ) : results ? (
          <>
            <p role="status">
              {results.total} live title matches for{" "}
              {prefs.jobTitles.join(", ")}
            </p>
            <p>
              Related titles follow your discovery setting. Location, work mode
              and other preferences influence the ranking.
            </p>
            {results.items.map(job => (
              <article key={job.id}>
                <Link to={"/app/opportunities/" + job.id}>{job.title}</Link>
                <p>
                  {job.company} · {job.location} ·{" "}
                  {job.titleFit === 1 ? "Related title" : "Title match"}
                </p>
              </article>
            ))}
            {results.total ? (
              <Link to="/app/opportunities?preferred=true">
                View all {results.total} matches
              </Link>
            ) : (
              <p>
                Try refreshing the live catalog or{" "}
                <Link to="/app/preferences">editing your job titles</Link>. The
                live source covers Canonical only.
              </p>
            )}
          </>
        ) : (
          <LoadingState size="section" label="Finding matching roles" />
        )}
      </section>
      <section>
        <h2>Sources and schedule</h2>
        <p>
          Search titles · {prefs.jobTitles.join(", ") || "None saved"} ·{" "}
          <Link to="/app/preferences">Edit preferences</Link>
        </p>
        {config ? (
          <>
            <label>
              Source
              <select
                value={
                  config.sources.includes("greenhouse")
                    ? "greenhouse"
                    : "company-sites"
                }
                onChange={e => set({ ...config, sources: [e.target.value] })}
              >
                <option value="greenhouse">
                  Canonical via Greenhouse · live
                </option>
                <option value="company-sites">Sample run only</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.scheduled}
                onChange={e => set({ ...config, scheduled: e.target.checked })}
              />{" "}
              Schedule live refreshes
            </label>
            <label>
              Frequency
              <select
                value={config.frequency}
                onChange={e => set({ ...config, frequency: e.target.value })}
              >
                {["daily", "weekly", "never"].map(f => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Time zone
              <input
                value={config.timezone}
                onChange={e => set({ ...config, timezone: e.target.value })}
              />
            </label>
            <small>
              Runs after 08:00 local time while the backend is online. Enable
              discovery and add a job title in preferences. Never disables
              scheduling.
            </small>
            <div>
              <button disabled={busy} onClick={() => void submit(false)}>
                Save sources
              </button>{" "}
              <button
                disabled={busy || polling}
                onClick={() => void submit(true)}
              >
                Run discovery
              </button>
            </div>
          </>
        ) : (
          <LoadingState size="section" label="Loading sources" />
        )}
        <p role="status">{message}</p>
      </section>
      <section>
        <h2>Recent runs</h2>
        {!runs.length && <p>No runs yet.</p>}
        {runs.map(r => (
          <article key={r.id}>
            <strong>
              {r.live ? "Canonical" : "Sample"} · {r.status}
            </strong>{" "}
            ·{" "}
            {new Date(r.created_at).toLocaleString(
              document.documentElement.lang || undefined,
            )}{" "}
            {!r.live && r.result_count === 0 ? (
              <span> · Legacy sample run, no live jobs searched</span>
            ) : (
              r.result_count !== null && (
                <span> · {r.result_count} catalog listings</span>
              )
            )}
            {r.failure && <p>{r.failure}</p>}
            {active.includes(r) && (
              <button
                onClick={async () => {
                  try {
                    await api("discovery/runs/" + r.id + "/cancel", "POST");
                    history(await api<Run[]>("discovery/runs"));
                  } catch (e) {
                    notice(String(e));
                  }
                }}
              >
                Cancel
              </button>
            )}
          </article>
        ))}
        <Link to="/app/opportunities">Browse opportunities</Link>
      </section>
    </div>
  );
}
