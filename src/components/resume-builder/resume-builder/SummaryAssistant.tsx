import { useRef, useEffect, useState } from "react";
import { api, ApiError } from "helpers/api";
import type { ResumeBuilderFormFields as Draft } from "types/form/resume-builder/ResumeBuilderFormFields.type";
import styles from "./SummaryAssistant.module.css";
const labels = {
  headline: "Headline",
  summary: "Professional summary",
  skills: "Skill order",
  experienceHighlights: "Experience",
  projects: "Project",
};
type Field = keyof typeof labels;
type Focus = "full" | "overview" | "experienceHighlights" | "projects";
type Suggestion = {
  field: Field;
  before: string;
  after: string;
  original: string;
  applied?: string;
  line?: number;
  prefix?: string;
  suffix?: string;
};
type Props = {
  draft: Draft;
  role: string;
  requirements: string;
  language: "en" | "fr";
  apply: (key: Field, value: string) => void;
};
export function SummaryAssistant({
  draft,
  role,
  requirements,
  language,
  apply,
}: Props) {
  const [focus, choose] = useState<Focus>("overview"),
    [line, pick] = useState(0);
  const [cards, setCards] = useState<Suggestion[]>([]),
    [note, say] = useState(""),
    [tip, ask] = useState("");
  const [busy, wait] = useState(false);
  const [progress, report] = useState("");
  const pending = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      pending.current?.abort();
      pending.current = null;
    },
    [],
  );
  const single = focus === "experienceHighlights" || focus === "projects";
  const lines = single ? draft[focus].split("\n") : [];
  const jobs: {
    label: string;
    line?: number;
    prefix: string;
    suffix: string;
    original: string;
    input: Record<string, string>;
  }[] = [];
  const base = { role, requirements, language };
  if (
    (focus === "overview" || focus === "full") &&
    (draft.headline + draft.summary + draft.skills).trim()
  ) {
    jobs.push({
      label: "Headline, summary and skills",
      prefix: "",
      suffix: "",
      original: "",
      input: {
        ...base,
        focus: "overview",
        excerpt: "",
        headline: draft.headline,
        summary: draft.summary,
        skills: draft.skills,
      },
    });
  }
  for (const field of ["experienceHighlights", "projects"] as const) {
    if (focus !== "full" && focus !== field) continue;
    draft[field].split("\n").forEach((original, index) => {
      if (single && index !== line) return;
      const suffix =
        field === "projects"
          ? (original.match(/ · https?:\/\/\S+$/i)?.[0] ?? "")
          : "";
      const body = original.slice(0, original.length - suffix.length);
      const cut =
        field === "projects" ? body.lastIndexOf(" · ") : body.indexOf(" — ");
      const prefix = cut < 0 ? "" : body.slice(0, cut + 3);
      const excerpt = body.slice(prefix.length);
      if (!excerpt.trim()) return;
      jobs.push({
        label: labels[field] + " " + (index + 1),
        line: index,
        prefix,
        suffix,
        original,
        input: {
          ...base,
          focus: field,
          excerpt,
          headline: "",
          summary: "",
          skills: "",
        },
      });
    });
  }
  function clear() {
    setCards([]);
    ask("");
    say("");
    report("");
  }
  function update(card: Suggestion, changes: Partial<Suggestion>) {
    setCards(prev => prev.map(c => (c === card ? { ...c, ...changes } : c)));
  }
  async function run() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    wait(true);
    clear();
    let completed = 0,
      failures = 0,
      count = 0;
    try {
      for (const job of jobs) {
        if (controller.signal.aborted) break;
        report(
          "Reviewing " +
            (completed + 1) +
            " of " +
            jobs.length +
            " · " +
            job.label,
        );
        try {
          const data = await api<Record<string, string>>(
            "ai/cv-review",
            "POST",
            { ...job.input, consent: true },
            controller.signal,
          );
          if (controller.signal.aborted) return;
          const next: Suggestion[] = [];
          if (job.input.focus === "overview") {
            for (const field of ["headline", "summary", "skills"] as const) {
              if (data[field])
                next.push({
                  field,
                  before: draft[field],
                  after: data[field],
                  original: draft[field],
                });
            }
            ask(data.tip ?? "");
          } else if (data.rewrite)
            next.push({
              field: job.input.focus as Field,
              line: job.line,
              prefix: job.prefix,
              suffix: job.suffix,
              original: job.original,
              before: job.input.excerpt,
              after: data.rewrite,
            });
          count += next.length;
          setCards(old => [...old, ...next]);
        } catch (e) {
          if (controller.signal.aborted) return;
          if (!(e instanceof ApiError) || ![400, 502].includes(e.status)) throw e;
          failures++;
          if (jobs.length === 1) throw e;
        }
        completed++;
      }
      say(
        count +
          " suggested changes" +
          (failures
            ? " · " +
              failures +
              " sections skipped because there was too little evidence or the response could not be verified."
            : ""),
      );
    } catch (e) {
      if (!controller.signal.aborted) {
        const messages: Record<number, string> = {
          403: "Confirm the AI request to continue. Your draft is still editable.",
          429: "Daily AI limit reached. Try again after midnight UTC.",
          502: "The AI response could not be verified. Your draft is unchanged.",
          503: "Local AI is unavailable. Check that Ollama is running and the model is installed.",
          504: "Ollama took too long. Try one CV section at a time.",
        };
        say(e instanceof ApiError ? messages[e.status] ?? e.message : String(e));
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        wait(false);
        if (controller.signal.aborted)
          say("Stopped. Completed suggestions are still available.");
      }
    }
  }
  const enough = jobs.length > 0;
  return (
    <section className={styles.panel} aria-label="AI suggestions">
      <header>
        <div>
          <h2>
            <i className="pi pi-sparkles" aria-hidden="true" /> AI suggestions
          </h2>
          <p>
            Local Ollama receives recognized professional terms only. If its summary cannot be verified, the editor can suggest a summary from your listed skills. Review every suggestion before applying it.
          </p>
        </div>
        <strong>{language === "fr" ? "Français" : "English"}</strong>
      </header>
      <div className={styles.tools}>
        <label>
          Review section
          <select
            disabled={busy}
            value={focus}
            onChange={e => {
              choose(e.target.value as Focus);
              pick(0);
              clear();
            }}
          >
            <option value="full">Full CV · all editable suggestions</option>
            <option value="overview">Headline, summary and skills</option>
            <option
              value="experienceHighlights"
              disabled={!draft.experienceHighlights.trim()}
            >
              Experience
            </option>
            <option value="projects" disabled={!draft.projects.trim()}>
              Projects
            </option>
          </select>
        </label>
        {single && (
          <label>
            Entry
            <select
              disabled={busy}
              value={line}
              onChange={e => {
                pick(Number(e.target.value));
                clear();
              }}
            >
              {lines.map((text, i) => (
                <option key={i} value={i}>
                  {i + 1} · {text.slice(0, 75)}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" disabled={busy || !enough} onClick={run}>
          {busy ? "Reviewing…" : "Get AI suggestions"}
        </button>
      </div>
      {focus === "full" && (
        <p>
          Includes your headline, summary, skills and each experience and
          project entry. Uses up to {jobs.length} local AI requests from your
          daily allowance. Contact details and education fields are excluded.
        </p>
      )}
      <details>
        <summary>
          Review the draft sections used to find professional terms
        </summary>
        {jobs.map(job => (
          <div key={job.label}>
            <strong>{job.label}</strong>
            {Object.entries(job.input)
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b> · {v}
                </p>
              ))}
          </div>
        ))}
      </details>
      {!enough && (
        <p>Add text to this section before requesting suggestions.</p>
      )}
      {busy && (
        <div>
          <p role="status">{progress}</p>
          <button
            className={styles.dismiss}
            type="button"
            onClick={() => pending.current?.abort()}
          >
            Stop review
          </button>
        </div>
      )}
      {note && <p role="status">{note}</p>}
      {
        <>
          {tip && (
            <p className={styles.tip}>
              <b>Consider this</b> · {tip}
            </p>
          )}
          {cards.map(card => {
            const current = draft[card.field];
            const entry =
              card.line === undefined
                ? current
                : current.split("\n")[card.line];
            const changed = entry !== (card.applied ?? card.original);
            const done = card.applied !== undefined;
            const value = done
              ? card.original
              : (card.prefix ?? "") + card.after.trim() + (card.suffix ?? "");
            const replacement =
              card.line === undefined
                ? value
                : current
                    .split("\n")
                    .map((v, i) => (i === card.line ? value : v))
                    .join("\n");
            return (
              <article key={card.field + String(card.line)}>
                <h3>
                  {labels[card.field]}
                  {card.line !== undefined ? " " + (card.line + 1) : ""}
                  {done ? " · Applied" : ""}
                </h3>
                <p>
                  <b>Original</b> · {card.before || "Empty"}
                </p>
                <label>
                  Suggestion
                  <textarea
                    value={card.after}
                    rows={card.field === "headline" ? 2 : 4}
                    readOnly={done || card.field === "skills"}
                    onChange={e => update(card, { after: e.target.value })}
                  />
                </label>
                {changed ? (
                  <p>This field has changed. Review it again.</p>
                ) : (
                  <div>
                    <button
                      type="button"
                      disabled={
                        !done &&
                        (!card.after.trim() ||
                          (card.line !== undefined &&
                            card.after.includes("\n")) ||
                          replacement.length >
                            {
                              headline: 180,
                              summary: 2000,
                              skills: 2000,
                              experienceHighlights: 8000,
                              projects: 4000,
                            }[card.field])
                      }
                      onClick={() => {
                        apply(card.field, replacement);
                        update(card, {
                          applied: done ? undefined : value,
                        });
                      }}
                    >
                      {done ? "Undo" : "Apply"}{" "}
                      {labels[card.field].toLowerCase()}
                    </button>
                    <button
                      type="button"
                      className={styles.dismiss}
                      onClick={() => setCards(cards.filter(c => c !== card))}
                    >
                      {done ? "Close" : "Dismiss"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </>
      }
    </section>
  );
}
