import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "helpers/api";
import type { ResumeBuilderFormFields as Draft } from "types/form/resume-builder/ResumeBuilderFormFields.type";
import type { JobOpportunity as Job } from "types/job-opportunities/JobOpportunity.type";
import styles from "./Flow.module.css";
type Version = {
  id: string;
  job_id: string | null;
  language?: "en" | "fr";
  title: string;
  created_at: string;
  approved_at: string | null;
};
function label(v: Version) {
  return (
    v.title +
    " · " +
    (v.language ?? "en").toUpperCase() +
    " · " +
    new Date(v.created_at).toLocaleString(
      document.documentElement.lang || undefined,
    ) +
    " · " +
    v.id.slice(0, 8)
  );
}
export function History({
  draft,
  restore,
  refresh,
}: {
  draft: Draft;
  restore: (v: Draft, language: "en" | "fr") => void;
  refresh: number;
}) {
  const [items, set] = useState<Version[]>([]),
    [error, fail] = useState(""),
    [selected, pick] = useState(""),
    [other, compare] = useState<Draft>(),
    [pdf, show] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    api<Version[]>("resumes")
      .then(set)
      .catch(e => fail(String(e)));
  }, [refresh]);
  useEffect(
    () => () => {
      if (pdf) URL.revokeObjectURL(pdf);
    },
    [pdf],
  );
  const item = items.find(v => v.id === selected);
  async function open(file: boolean) {
    wait(true);
    fail("");
    try {
      const path = "resumes/" + selected;
      if (file) show(URL.createObjectURL(await api<Blob>(path + "/file")));
      else compare(await api<Draft>(path));
    } catch (e) {
      fail(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div className={styles.card}>
      <h3>Saved versions</h3>
      <p>
        Approval saves a private copy of the draft, profile, listing and
        template. A custom template needs a line containing % CAREERMATCH_BODY
        inside the document.
      </p>
      {items.length > 0 && (
        <>
          <label>
            Version
            <select
              disabled={busy}
              value={selected}
              onChange={e => {
                pick(e.target.value);
                compare(undefined);
                show("");
                fail("");
              }}
            >
              <option value="">Choose a saved version</option>
              {items.map(v => (
                <option key={v.id} value={v.id}>
                  {v.approved_at ? "Approved" : "Draft"} · {label(v)}
                </option>
              ))}
            </select>
          </label>
          {item && (
            <div>
              <button disabled={busy} onClick={() => open(false)}>
                Compare with editor
              </button>
              {item.approved_at && (
                <button disabled={busy} onClick={() => open(true)}>
                  Preview PDF
                </button>
              )}
            </div>
          )}
          {other && (
            <>
              <details open>
                <summary>Changes from current editor to saved version</summary>
                {(Object.keys(other) as (keyof Draft)[])
                  .filter(k => draft[k] !== other[k])
                  .map(k => (
                    <div key={k}>
                      <strong>{k}</strong>
                      <pre>
                        {draft[k] || "—"} → {other[k] || "—"}
                      </pre>
                    </div>
                  ))}
              </details>
              <button onClick={() => restore(other, item?.language ?? "en")}>
                Replace editor with this copy
              </button>
            </>
          )}
          {pdf && (
            <>
              <iframe title="Approved PDF" src={pdf} />
              <a href={pdf} download="resume.pdf">
                Download approved PDF
              </a>
            </>
          )}
        </>
      )}
      {busy && <p role="status">Preparing version…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function FitReview({ job }: { job: string }) {
  const [preview, set] = useState<{
      input: Record<string, string>;
      revision: string;
    }>(),
    [message, say] = useState(""),
    [busy, wait] = useState(false);
  async function run() {
    wait(true);
    say("");
    try {
      if (!preview)
        set(await api<NonNullable<typeof preview>>("ai/fit/" + job));
      else {
        const r = await api<{ skill: string; advice: string }>(
          "ai/fit",
          "POST",
          { job, revision: preview.revision, consent: true },
        );
        say(r.skill + " — " + r.advice);
      }
    } catch (e) {
      say(String(e));
      set(undefined);
    } finally {
      wait(false);
    }
  }
  return (
    <section className={styles.card}>
      <h3>Profile evidence</h3>
      <p>
        Check exact matches against your saved skills. A keyword alone cannot
        verify experience or qualifications. Only this excerpt goes to local
        Ollama if you choose to continue.
      </p>
      {preview &&
        Object.entries(preview.input).map(([key, value]) => (
          <p key={key}>
            <strong>
              {{
                role: "Target role",
                matched: "Evidence from profile skills",
                unverified: "Not listed in your skills",
                requirements: "Listing excerpt",
              }[key] ?? key}
            </strong>{" "}
            {value || "—"}
          </p>
        ))}
      <button disabled={busy} onClick={run}>
        {busy
          ? "Working…"
          : preview
            ? "Send excerpt to Ollama for a priority skill"
            : "Compare saved skills"}
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
type CV = { id: string; fileName: string };
export function Handoff({ job, name }: { job: Job; name: string }) {
  const [mode, choose] = useState("manual"),
    [answer, write] = useState(""),
    [requestKey, renew] = useState(() => crypto.randomUUID());
  const [choices, set] = useState<{ value: string; label: string }[]>([]),
    [selected, pick] = useState(""),
    [message, say] = useState(""),
    [done, finish] = useState(false),
    [confirmed, confirm] = useState(false),
    [busy, wait] = useState(false);
  useEffect(() => {
    Promise.all([api<CV[]>("cvs"), api<Version[]>("resumes")])
      .then(([docs, versions]) =>
        set([
          ...docs.map(d => ({
            value: "cvs/" + d.id,
            label: d.fileName + " · " + d.id.slice(0, 8),
          })),
          ...versions
            .filter(v => v.approved_at && (!v.job_id || v.job_id === job.id))
            .map(v => ({ value: "resumes/" + v.id, label: label(v) })),
        ]),
      )
      .catch(e => say(String(e)));
  }, [job.id]);
  async function handle(record: boolean) {
    wait(true);
    say("");
    try {
      if (record) {
        const result = await api<{ id: string }>("handoffs", "POST", {
          job: job.id,
          attachment: selected,
          confirmed,
          mode,
          answer,
          requestKey,
          date: new Date().toLocaleDateString("sv-SE"),
        });
        if (mode === "manual") finish(true);
        else
          say(
            "Local test receipt " +
              result.id +
              ". Nothing was sent or added to the tracker.",
          );
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await api<Blob>(selected + "/file"));
        a.download = "resume.pdf";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      }
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <main className={styles.page}>
      <h1>
        {job.title} · {job.company}
      </h1>
      {done ? (
        <Link to="/app/applications">Recorded. View application tracker</Link>
      ) : (
        <section>
          <h2>Prepare your application</h2>
          <p>{name || "No saved contact details"}</p>
          <Link to="/app/profile">Review contact details</Link>
          <p>Employer destination · {new URL(job.sourceUrl!).hostname}</p>
          <details>
            <summary>Requirements and open questions</summary>
            <ul>
              {job.qualifications.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
            <p>
              Check work authorization, location, availability and required
              answers on the employer’s form.
            </p>
          </details>
          <p>
            Review the employer’s requirements and submit on their website.
            CareerMatch sends no files or answers.
          </p>
          <Link to={"/app/resume-builder?job=" + job.id}>Tailor a résumé</Link>
          <Link to="/app/cv">Upload a CV</Link>
          <label>
            Attachment
            <select
              disabled={busy}
              value={selected}
              onChange={e => {
                pick(e.target.value);
                renew(crypto.randomUUID());
                confirm(false);
              }}
            >
              <option value="">Choose a CV or approved version</option>
              {choices.map(c => (
                <option value={c.value} key={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <button disabled={!selected || busy} onClick={() => handle(false)}>
            Download for review
          </button>
          <a target="_blank" rel="noreferrer" href={job.sourceUrl!}>
            Open {job.company} application
          </a>
          <label>
            Action
            <select
              aria-label="Action"
              value={mode}
              disabled={busy}
              onChange={e => {
                choose(e.target.value);
                renew(crypto.randomUUID());
                confirm(false);
                say("");
              }}
            >
              <option value="manual">Log my own submission</option>
              <option value="sandbox">Local rehearsal only</option>
            </select>
          </label>
          <label>
            Notes or practice answer
            <textarea
              maxLength={1500}
              disabled={busy}
              value={answer}
              onChange={e => {
                write(e.target.value);
                renew(crypto.randomUUID());
                confirm(false);
              }}
            />
          </label>
          <label>
            <input
              disabled={!selected || busy}
              type="checkbox"
              checked={confirmed}
              onChange={e => confirm(e.target.checked)}
            />{" "}
            {mode === "manual"
              ? "I submitted this file to the employer myself."
              : "I reviewed the employer, attachment and answer for this local test."}
          </label>
          <button disabled={!confirmed || busy} onClick={() => handle(true)}>
            {mode === "manual"
              ? "Record in tracker"
              : "Create local test receipt"}
          </button>
          <p role="status">{message}</p>
        </section>
      )}
    </main>
  );
}
