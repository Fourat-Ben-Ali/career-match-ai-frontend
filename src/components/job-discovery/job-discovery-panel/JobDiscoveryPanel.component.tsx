import { MarketSelect } from "components/shared/MarketSelect";
import { LoadingState } from "components/shared/loading-state/LoadingState";
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { api } from "helpers/api";
import type { JobPreferences } from "types/job-preferences/JobPreferences.type";
import styles from "pages/Flow.module.css";
type Run = {
  sources: string[];
  finished_at: string | null;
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
    marketTotal: number;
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
  const { preferences: prefs } = useOutletContext<{
    preferences: JobPreferences;
  }>();
  const [market, area] = useState<string>(() => {
    const q = new URLSearchParams(location.search).get("market");
    return q && ["tn", "tn-remote", "regional", "all"].includes(q)
      ? q
      : (prefs.market ?? "all");
  });
  const local = market === "tn" || market === "tn-remote";
  const [initialLocal] = useState(local);
  const source = local ? "tunisia" : "greenhouse";
  const last = runs.find(
    r => r.status === "completed" && r.sources.includes(source) && !r.failure,
  );
  const [error, fail] = useState("");
  const active = runs.filter(r => ["queued", "running"].includes(r.status));
  const polling = active.length > 0;
  const latest = runs[0]?.id + "-" + runs[0]?.status;
  useEffect(() => {
    let current = true;
    api<Results>("opportunities?preferred=true&limit=5&market=" + market)
      .then(data => {
        if (current) {
          show(data);
          fail("");
        }
      })
      .catch(e => {
        if (current) fail(String(e));
      });
    return () => {
      current = false;
    };
  }, [latest, market]);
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
          sources: initialLocal ? ["tunisia"] : c.sources,
          timezone: c.scheduled
            ? c.timezone
            : Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      )
      .catch(e => notice(String(e)));
  }, [initialLocal]);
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
        <MarketSelect
          value={market}
          onChange={value => {
            area(value);
            show(undefined);
            fail("");
            if (config)
              set({
                ...config,
                sources: [
                  value === "tn" || value === "tn-remote"
                    ? "tunisia"
                    : "greenhouse",
                ],
              });
          }}
        />
        <Link to={"/app/opportunities?market=" + market}>
          {results
            ? "Browse all " + results.marketTotal + " jobs in this area"
            : "Browse jobs in this area"}
        </Link>
        {local && <p>Devoteam, Sopra Steria and Inetum · SmartRecruiters</p>}
        {last && (
          <small>
            Last successful refresh for this account ·{" "}
            {new Date(last.finished_at ?? last.created_at).toLocaleString()}
          </small>
        )}
        {error && <p role="alert">{error}</p>}
        {local && (
          <p>
            More places to look ·{" "}
            <a
              href="https://www.actia.com/carrieres/"
              target="_blank"
              rel="noreferrer"
            >
              ACTIA careers
            </a>{" "}
            ·{" "}
            <a
              href="https://www.keejob.com/offres-emploi/metiers/recrutement-informatique-multimedia-ingenieur-en-informatique-industrielle/"
              target="_blank"
              rel="noreferrer"
            >
              Keejob industrial computing
            </a>
            . These external listings are excluded from the counts.
          </p>
        )}
        {error ? null : !prefs.jobTitles.length ? (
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
              <Link to={"/app/opportunities?preferred=true&market=" + market}>
                View all {results.total} matches
              </Link>
            ) : (
              <p>
                {results.marketTotal
                  ? "No saved titles match these jobs. Browse the full list above or "
                  : "There are no jobs in this area yet. Refresh the source or "}
                <Link to="/app/preferences">edit your preferences</Link>.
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
                  config.sources.includes("tunisia")
                    ? "tunisia"
                    : config.sources.includes("greenhouse")
                      ? "greenhouse"
                      : "company-sites"
                }
                onChange={e => set({ ...config, sources: [e.target.value] })}
              >
                <option value="tunisia">Tunisia · SmartRecruiters</option>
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
              {r.sources.includes("tunisia")
                ? "Tunisia"
                : r.live
                  ? "Canonical"
                  : "Sample"}{" "}
              · {r.status}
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
        <Link to={"/app/opportunities?market=" + market}>
          Browse opportunities
        </Link>
      </section>
    </div>
  );
}
