import { LoadingState } from "components/shared/loading-state/LoadingState";
import { useEffect, useState } from "react";
import { api } from "helpers/api";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import { FeedbackState } from "components/shared";
import styles from "./Dashboard.page.module.css";

const metrics = (counts: Record<string, number>) => [
  {
    icon: "pi-file",
    label: "CVs uploaded",
    value: counts.cvs,
  },
  {
    icon: "pi-bookmark",
    label: "Saved opportunities",
    value: counts.bookmarks,
  },
  {
    icon: "pi-briefcase",
    label: "Applications tracked",
    value: counts.applications,
  },
];

const quickActions = [
  {
    description: "Add the experience and skills you want to highlight.",
    icon: "pi-user-edit",
    label: "Build your profile",
    path: "/app/profile",
  },
  {
    description: "Preview and manage a CV in your account.",
    icon: "pi-file",
    label: "Manage your CV",
    path: "/app/cv",
  },
  {
    description: "Create and review a role-focused resume draft.",
    icon: "pi-file-edit",
    label: "Build a tailored resume",
    path: "/app/resume-builder",
  },
  {
    description: "Browse roles and compare your preferences.",
    icon: "pi-search",
    label: "Browse opportunities",
    path: "/app/opportunities",
  },
];

export const DashboardPage = (): ReactElement => {
  const [data, setData] =
    useState<
      [Record<string, number>, { title: string; createdAt: string }[]]
    >();
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      api<Record<string, number>>("dashboard/summary"),
      api<{ title: string; createdAt: string }[]>("dashboard/activity"),
    ])
      .then(setData)
      .catch(e => setError(String(e)));
  }, []);
  if (!data)
    return error ? (
      <p role="alert">{error}</p>
    ) : (
      <LoadingState label="Loading your dashboard" />
    );
  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Overview</p>
        <h1>Welcome to your workspace</h1>
        <p className={styles.description}>
          Your saved documents, opportunities and application activity.
        </p>
      </header>

      <section aria-label="Career search metrics" className={styles.metrics}>
        {metrics(data[0]).map(metric => (
          <article className={styles.metricCard} key={metric.label}>
            <span aria-hidden="true" className={styles.metricIcon}>
              <i className={`pi ${metric.icon}`} />
            </span>
            <p className={styles.metricLabel}>{metric.label}</p>
            <p className={styles.metricValue}>{metric.value}</p>
          </article>
        ))}
      </section>

      <div className={styles.content}>
        <section
          aria-labelledby="recent-activity-heading"
          className={styles.panel}
        >
          <h2 className={styles.panelHeading} id="recent-activity-heading">
            Recent activity
          </h2>
          {data[1].length ? (
            data[1].map((item, i) => (
              <p key={i}>
                {item.title}
                <br />
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </p>
            ))
          ) : (
            <FeedbackState
              status="empty"
              title="No recent activity"
              message="Add a CV or track an application to get started."
            />
          )}
        </section>

        <section
          aria-labelledby="quick-actions-heading"
          className={styles.panel}
        >
          <h2 className={styles.panelHeading} id="quick-actions-heading">
            Quick actions
          </h2>
          <div className={styles.actions}>
            {quickActions.map(action => (
              <Link
                className={styles.action}
                key={action.path}
                to={action.path}
              >
                <span aria-hidden="true" className={styles.actionIcon}>
                  <i className={`pi ${action.icon}`} />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionLabel}>{action.label}</span>
                  <span className={styles.actionDescription}>
                    {action.description}
                  </span>
                </span>
                <span aria-hidden="true" className={styles.actionArrow}>
                  <i className="pi pi-arrow-up-right" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
export default DashboardPage;
