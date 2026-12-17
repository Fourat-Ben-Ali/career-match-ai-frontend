import { LoadingState } from "components/shared/loading-state/LoadingState";
import type { ReactElement } from "react";
import type { FeedbackStateProps } from "types";
import styles from "./FeedbackState.module.css";

const statusDetails = {
  empty: { icon: "pi pi-inbox", label: "No results" },
  error: { icon: "pi pi-exclamation-circle", label: "Something went wrong" },
  success: { icon: "pi pi-check-circle", label: "Completed" },
} as const;

export const FeedbackState = ({
  action,
  message,
  status,
  title,
}: FeedbackStateProps): ReactElement => {
  if (status === "loading")
    return <LoadingState size="section" label={title ?? message} />;
  const { label } = statusDetails[status];

  return (
    <section
      aria-live={status === "error" ? "assertive" : "polite"}
      className={`${styles.feedback} ${styles[status]}`}
      role={status === "error" ? "alert" : "status"}
    >
      <div className={styles.content}>
        <h2 className={styles.title}>{title ?? label}</h2>
        <p className={styles.message}>{message}</p>
        {action && <div className={styles.action}>{action}</div>}
      </div>
    </section>
  );
};
