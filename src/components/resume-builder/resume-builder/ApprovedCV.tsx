import { useEffect, useState } from "react";
import { api } from "helpers/api";
import { LoadingState } from "components/shared/loading-state/LoadingState";
import styles from "pages/Flow.module.css";
export function ApprovedCV({ id, name }: { id: string; name: string }) {
  const [url, setUrl] = useState(""),
    [error, fail] = useState(""),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true,
      link = "";
    const timer = setTimeout(() => {
      api<Blob>("resumes/" + id + "/file")
        .then(file => {
          if (live) {
            link = URL.createObjectURL(file);
            setUrl(link);
          }
        })
        .catch(e => {
          if (live) fail(String(e));
        });
    }, 50);
    return () => {
      live = false;
      clearTimeout(timer);
      if (link) URL.revokeObjectURL(link);
    };
  }, [id, attempt]);
  return (
    <section className={styles.card} aria-label="Approved CV">
      {error ? (
        <p role="alert">
          {error}{" "}
          <button
            type="button"
            onClick={() => {
              fail("");
              retry(n => n + 1);
            }}
          >
            Retry PDF
          </button>
        </p>
      ) : url ? (
        <>
          <a download={name + "-CV.pdf"} href={url}>
            Download CV as PDF
          </a>
          <iframe title="Approved CV preview" src={url} />
        </>
      ) : (
        <LoadingState size="section" label="Preparing your PDF" />
      )}
    </section>
  );
}
