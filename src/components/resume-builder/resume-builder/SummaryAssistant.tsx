import { useEffect, useState } from "react";
import { api } from "helpers/api";
import { SharedButton } from "components/shared";
import styles from "./SummaryAssistant.module.css";

type Input = { role: string; skills: string; summary: string };
type Props = Input & { apply: (value: string) => void };

export function SummaryAssistant({ role, skills, summary, apply }: Props) {
  const [status, setStatus] = useState<{
    enabled: boolean;
    model: string;
    dailyLimit: number;
  }>();
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  useEffect(() => {
    api<{ enabled: boolean; model: string; dailyLimit: number }>("ai/status")
      .then(setStatus)
      .catch(() =>
        setError("Local AI unavailable. You can still edit the draft."),
      );
  }, []);
  async function suggest() {
    if (!consent || pending) return;
    setPending(true);
    setConsent(false);
    setError("");
    setSuggestion("");
    try {
      const result = await api<{ summary: string }>(
        "ai/resume-summary",
        "POST",
        { role, skills, summary, consent: true },
      );
      setSuggestion(result.summary);
    } catch (e) {
      setError(String(e));
    } finally {
      setPending(false);
    }
  }
  if (!status?.enabled)
    return (
      <p role="status">
        {error ||
          (status
            ? "Local AI is disabled. Edit the summary manually."
            : "Checking local AI...")}
      </p>
    );
  return (
    <section className={styles.panel} aria-label="Local AI summary">
      <strong>Suggest a summary with {status.model}</strong>
      <p>
        Only these fields go to Ollama on the backend machine. Remove sensitive
        details first. Limit of {status.dailyLimit} requests per day.
      </p>
      <dl>
        {Object.entries({ Role: role, Skills: skills, Summary: summary }).map(
          ([label, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text || "Empty"}</dd>
            </div>
          ),
        )}
      </dl>
      <label>
        <input
          type="checkbox"
          disabled={pending}
          checked={consent}
          onChange={e => setConsent(e.target.checked)}
        />{" "}
        I agree to process these fields for this request.
      </label>
      <SharedButton
        type="button"
        disabled={pending || !consent || !(skills.trim() || summary.trim())}
        label={pending ? "Writing..." : "Suggest summary"}
        onClick={() => void suggest()}
      />
      {error && <p role="alert">{error}</p>}
      {suggestion && (
        <div aria-live="polite">
          <strong>Check every claim before applying</strong>
          <p>{suggestion}</p>
          <SharedButton
            type="button"
            label="Use suggestion"
            onClick={() => {
              apply(suggestion);
              setSuggestion("");
            }}
          />
          <SharedButton
            type="button"
            appearance="text"
            label="Discard"
            onClick={() => setSuggestion("")}
          />
        </div>
      )}
    </section>
  );
}
