import { useEffect, useState } from "react";
import { api, cache } from "helpers/api";
import type { CandidateProfileFormFields as Profile } from "types";
import styles from "./CvReview.module.css";

const labels = {
  fullName: "Full name",
  email: "Email",
  phone: "Phone",
  headline: "Headline",
  location: "Location",
  skill: "Skill",
  experience: "Job title",
  education: "Qualification",
};
type Kind = keyof typeof labels;
type Fact = { kind: Kind; value: string; organization: string; source: string };
type Row = Fact & {
  selected: boolean;
  startDate: string;
  endDate: string;
  ai?: boolean;
};
const statuses = {
  pending: "Ready to extract.",
  ready: "Review the suggestions against the original PDF.",
  locked:
    "This PDF is password protected. Upload an unlocked copy or enter details manually.",
  empty:
    "No readable text was found. Scanned PDFs need OCR. You can enter details manually.",
  unreadable:
    "This PDF could not be read. Try another copy or enter details manually.",
  limit:
    "Use a PDF with at most 25 pages and 100,000 characters or enter the details manually.",
};
type Extraction = {
  needsOcr?: boolean;
  status: keyof typeof statuses;
  text: string;
  facts: Fact[];
};
type Corrections = Record<
  "fullName" | "email" | "phone" | "location" | "headline",
  string
> & { skills: string[] };
type Props = {
  id: string;
  corrections: Corrections | null;
  onSave: (values: Corrections) => void;
};
// PostgreSQL jsonb can reorder keys between a write and the next read.
function snapshot(profile: Profile) {
  return JSON.stringify(profile, (_key, value) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(
          Object.entries(value).sort(([a], [b]) => a.localeCompare(b)),
        )
      : value,
  );
}
const scalar = ["fullName", "email", "phone", "headline", "location"] as const;
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const row = (kind: Kind, value = "", source = "", organization = ""): Row => ({
  kind,
  value,
  source,
  organization,
  selected: false,
  startDate: "",
  endDate: "",
});
function combine(rows: Row[], facts: Fact[], ai = false) {
  const next = [...rows];
  for (const fact of facts) {
    const index = next.findIndex(
      r =>
        r.kind === fact.kind &&
        norm(r.value) === norm(fact.value) &&
        norm(r.organization) === norm(fact.organization),
    );
    if (index >= 0) {
      if (ai && !next[index].source)
        next[index] = { ...next[index], source: fact.source };
      continue;
    }
    const blank = next.findIndex(
      r => r.kind === fact.kind && !r.value && !r.organization && !r.selected,
    );
    const range = fact.source.match(
      /\b(\d{4}-(?:0[1-9]|1[0-2]))\s*(?:-|–|—|to)\s*(\d{4}-(?:0[1-9]|1[0-2]))\b/i,
    );
    const suggestion = {
      ...row(fact.kind, fact.value, fact.source, fact.organization),
      ai,
      startDate: range?.[1] ?? "",
      endDate: range?.[2] ?? "",
    };
    if (blank >= 0) next[blank] = suggestion;
    else next.push(suggestion);
  }
  return next;
}
function initial(data: Extraction, corrections: Corrections | null) {
  const rows = scalar.map(kind =>
    row(
      kind,
      corrections?.[kind] || "",
      corrections?.[kind] ? "Saved CV correction" : "",
    ),
  );
  for (const skill of corrections?.skills ?? [])
    rows.push(row("skill", skill, "Saved CV correction"));
  return combine(
    rows,
    corrections
      ? data.facts.filter(
          f => f.kind === "experience" || f.kind === "education",
        )
      : data.facts,
  );
}
function current(profile: Profile, kind: Kind) {
  if (kind === "experience")
    return profile.experience
      .map(item => item.role + " · " + item.company)
      .join(", ");
  if (kind === "education")
    return profile.education
      .map(item => item.qualification + " · " + item.institution)
      .join(", ");
  if (kind === "skill") return profile.skills.map(item => item.name).join(", ");
  return profile[kind];
}
function merge(profile: Profile, rows: Row[]) {
  const result = structuredClone(profile);
  for (const item of rows.filter(r => r.selected)) {
    const { kind, startDate, endDate } = item,
      value = item.value.trim(),
      organization = item.organization.trim();
    if (!value) throw Error("Complete or uncheck empty fields.");
    if (kind === "education" || kind === "experience") {
      if (!organization)
        throw Error("Enter the organization for every selected entry.");
      if (startDate && endDate && endDate < startDate)
        throw Error("Check the start and end dates.");
      const same = (a: string, b: string, start: string, end: string) =>
        norm(a) === norm(value) &&
        norm(b) === norm(organization) &&
        (!startDate || !start || startDate === start) &&
        (!endDate || !end || endDate === end);
      if (
        kind === "experience" &&
        !result.experience.some(e =>
          same(e.role, e.company, e.startDate, e.endDate),
        )
      )
        result.experience.push({
          role: value,
          company: organization,
          startDate,
          endDate,
          location: "",
          description: "",
        });
      if (
        kind === "education" &&
        !result.education.some(e =>
          same(e.qualification, e.institution, e.startDate, e.endDate),
        )
      )
        result.education.push({
          qualification: value,
          institution: organization,
          startDate,
          endDate,
          fieldOfStudy: "",
        });
    } else if (kind === "skill") {
      if (!result.skills.some(s => norm(s.name) === norm(value)))
        result.skills.push({ name: value, level: "" });
    } else result[kind] = value;
  }
  if (!result.fullName || !result.email)
    throw Error("Select or enter a name and email to create your profile.");
  return result;
}
export function CvReview({ id, corrections, onSave }: Props) {
  const path = "cvs/" + id;
  const [data, setData] = useState<Extraction>();
  const [rows, setRows] = useState<Row[]>([]);
  const [profile, setProfile] = useState<Profile>();
  const [busy, setBusy] = useState("Reading PDF…");
  const [notice, setNotice] = useState("");
  const [model, setModel] = useState("");
  const [part, setPart] = useState(0);
  const [consent, setConsent] = useState(false);
  const [scanning, scan] = useState(false);
  async function recognize() {
    scan(true);
    setBusy("Starting local OCR…");
    setNotice("");
    const timer = setInterval(() => {
      api<{ page: number; total: number }>(path + "/ocr")
        .then(r => {
          if (r.total) setBusy("Reading page " + r.page + " of " + r.total);
        })
        .catch(() => {});
    }, 1200);
    try {
      const { result, state } = await api<{
        result: Extraction | null;
        state: string;
      }>(path + "/ocr", "POST");
      if (result) {
        setData(result);
        setRows(old => combine(old, result.facts));
      }
      setNotice("OCR " + state + ". Review all suggestions before importing.");
    } catch (e) {
      setNotice(String(e));
    } finally {
      clearInterval(timer);
      scan(false);
      setBusy("");
    }
  }
  const [attempt, retry] = useState(0);
  const [saved, setSaved] = useState(corrections);
  const [kind, setKind] = useState<Kind>("skill");
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        let parsed = attempt
          ? undefined
          : await api<Extraction>(path + "/extraction");
        if (!live) return;
        if (!parsed || parsed.status === "pending")
          parsed = await api<Extraction>(path + "/extract", "POST");
        if (!live) return;
        setData(parsed);
        setRows(initial(parsed, saved));
      } catch (e) {
        if (live) setNotice(String(e));
      } finally {
        if (live) setBusy("");
      }
    }
    void load();
    api<Profile>("profile")
      .then(p => {
        if (live) setProfile(p);
      })
      .catch(e => {
        if (live) setNotice(String(e));
      });
    api<{ enabled: boolean; model: string }>("ai/status")
      .then(s => {
        if (live && s.enabled) setModel(s.model);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [path, attempt, saved]);
  const text = data?.text || "";
  const excerpts: string[] = [];
  let rest = text;
  while (rest.length > 1500) {
    const boundary = rest.lastIndexOf("\n", 1499);
    let end = boundary >= 700 ? boundary + 1 : 1500;
    if (/[\uD800-\uDBFF]/.test(rest[end - 1])) end--;
    excerpts.push(rest.slice(0, end));
    rest = rest.slice(end);
  }
  if (rest) excerpts.push(rest);
  const excerpt = excerpts[part] ?? "";
  const count = rows.filter(r => r.selected).length;
  function edit(i: number, patch: Partial<Row>) {
    setNotice("");
    setRows(old =>
      old.map((r, index) =>
        index === i
          ? { ...r, ...patch }
          : patch.selected &&
              r.kind === old[i].kind &&
              scalar.some(k => k === r.kind)
            ? { ...r, selected: false }
            : r,
      ),
    );
  }
  async function action(type: "ai" | "save" | "import") {
    setBusy(type === "ai" ? "Reading this excerpt with Ollama…" : "Saving…");
    setNotice("");
    try {
      if (type === "ai") {
        setConsent(false);
        const facts = await api<Fact[]>(path + "/suggestions", "POST", {
          text: excerpt,
          consent,
        });
        const next = combine(rows, facts, true);
        setRows(next);
        setNotice(
          next.filter(r => r.ai).length > rows.filter(r => r.ai).length
            ? "Review the additional AI suggestions below."
            : "No additional supported suggestions found in this excerpt.",
        );
      } else if (type === "save") {
        const get = (k: Kind) =>
          rows.find(r => r.kind === k && r.selected)?.value ??
          rows.find(r => r.kind === k)?.value ??
          "";
        const values = {
          fullName: get("fullName"),
          email: get("email"),
          headline: get("headline"),
          location: get("location"),
          phone: get("phone"),
          skills: rows
            .filter(r => r.kind === "skill" && r.value.trim())
            .map(r => r.value.trim()),
        };
        await api(path, "PATCH", values);
        onSave(values);
        setNotice("Contact details and skills saved to this CV only.");
      } else if (profile && count) {
        const latest = await api<Profile>("profile");
        if (snapshot(latest) !== snapshot(profile)) {
          setProfile(latest);
          setNotice(
            "Your profile changed. Review the updated values and confirm again.",
          );
          return;
        }
        const updated = merge(latest, rows);
        if (snapshot(updated) !== snapshot(latest)) {
          const result = await api<Profile>("profile", "PUT", updated);
          cache("candidate-profile", result);
          setProfile(result);
          setNotice("Selected details imported into your profile.");
        } else setNotice("These details are already in your profile.");
        setRows(rows.map(r => ({ ...r, selected: false })));
      }
    } catch (e) {
      setNotice(String(e));
    } finally {
      setBusy("");
    }
  }
  return (
    <section className={styles.review} aria-label="CV import">
      <h3>Review CV details</h3>
      {scanning ? (
        <button
          type="button"
          onClick={() =>
            api(path + "/ocr/cancel", "POST").catch(e => setNotice(String(e)))
          }
        >
          Cancel OCR
        </button>
      ) : (
        data &&
        (data.status === "empty" || data.needsOcr) && (
          <button type="button" disabled={!!busy} onClick={recognize}>
            Read scanned pages locally (English / French)
          </button>
        )
      )}
      <p role="status">{busy || (data ? statuses[data.status] : "")}</p>
      <fieldset disabled={!!busy}>
        <button
          type="button"
          onClick={() => {
            if (
              rows.length &&
              !confirm("Extract again and replace unsaved suggestions?")
            )
              return;
            setBusy("Reading PDF…");
            setConsent(false);
            setPart(0);
            setSaved(corrections);
            retry(attempt + 1);
          }}
        >
          Retry extraction
        </button>
        {text && (
          <details>
            <summary>Read extracted text</summary>
            <pre>{text}</pre>
          </details>
        )}
        {model && text && (
          <details>
            <summary>Optional AI suggestions · {model}</summary>
            <p>
              Local Ollama receives only recognized skill keywords from this excerpt. Each request
              counts toward your daily limit.
            </p>
            {text.length > 1500 && (
              <label>
                Excerpt{" "}
                <select
                  value={part}
                  onChange={e => {
                    setPart(Number(e.target.value));
                    setConsent(false);
                  }}
                >
                  {Array.from({ length: excerpts.length }, (_, i) => (
                    <option key={i} value={i}>
                      {i + 1} of {excerpts.length}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <pre>{excerpt}</pre>
            <label>
              <input
                type="checkbox"
                checked={consent}
                onChange={e => setConsent(e.target.checked)}
              />{" "}
              I agree to process this excerpt locally.
            </label>
            <button disabled={!consent} onClick={() => void action("ai")}>
              Suggest fields with AI
            </button>
          </details>
        )}
        <p>
          Check the fields you want to import. Selected contact details replace
          saved values. Skills, jobs and qualifications are added once. Verify
          dates manually and leave unknown dates blank.
        </p>
        {rows.map((r, i) => (
          <article key={i}>
            <label>
              <input
                type="checkbox"
                checked={r.selected}
                onChange={e => edit(i, { selected: e.target.checked })}
              />{" "}
              Import {labels[r.kind].toLowerCase()}{" "}
              {r.ai && <strong>· AI suggestion</strong>}
            </label>
            <input
              aria-label={labels[r.kind]}
              value={r.value}
              onChange={e => edit(i, { value: e.target.value })}
            />
            {(r.kind === "experience" || r.kind === "education") && (
              <>
                <label>
                  {r.kind === "experience" ? "Employer" : "School"}
                  <input
                    value={r.organization}
                    onChange={e => edit(i, { organization: e.target.value })}
                  />
                </label>
                <small>
                  {r.startDate && r.endDate
                    ? "Check the suggested dates against the source."
                    : "Dates need review. Leave unknown months blank."}
                </small>
                <label>
                  Start month
                  <input
                    type="month"
                    value={r.startDate}
                    onChange={e => edit(i, { startDate: e.target.value })}
                  />
                </label>
                <label>
                  End month
                  <input
                    type="month"
                    value={r.endDate}
                    onChange={e => edit(i, { endDate: e.target.value })}
                  />
                </label>
              </>
            )}
            {r.source && <small>Source · {r.source}</small>}
            {profile && (
              <small>Current · {current(profile, r.kind) || "Empty"}</small>
            )}
          </article>
        ))}
        <div>
          <select
            aria-label="Entry type"
            value={kind}
            onChange={e => setKind(e.target.value as Kind)}
          >
            <option value="skill">Skill</option>
            <option value="experience">Experience</option>
            <option value="education">Education</option>
          </select>
          <button onClick={() => setRows([...rows, row(kind)])}>
            Add entry
          </button>
        </div>
        <button disabled={!data} onClick={() => void action("save")}>
          Save contact details and skills to CV
        </button>
        <button
          className={styles.primary}
          disabled={!profile || !count}
          onClick={() => void action("import")}
        >
          Import selected ({count})
        </button>
        <button
          onClick={() => {
            if (data) setRows(initial(data, corrections));
            setConsent(false);
            setNotice("Review cancelled. Your profile is unchanged.");
          }}
        >
          Cancel review
        </button>
      </fieldset>
      <p role="status">{notice}</p>
    </section>
  );
}
