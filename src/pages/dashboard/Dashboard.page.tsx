import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import { FeedbackState } from "components/shared";
import styles from "./Dashboard.page.module.css";

const metrics = [
  {
    icon: "pi-file",
    label: "CVs uploaded",
    value: "0",
  },
  {
    icon: "pi-bookmark",
    label: "Saved opportunities",
    value: "0",
  },
  {
    icon: "pi-briefcase",
    label: "Applications tracked",
    value: "0",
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
    description: "Preview and manage a CV in this browser-only demo.",
    icon: "pi-file",
    label: "Manage your CV",
    path: "/app/cv",
  },
  {
    description: "Matching opportunities are planned for a later feature.",
    icon: "pi-search",
    label: "Browse opportunities",
    path: "/app/opportunities",
  },
];

export const DashboardPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Overview</p>
      <h1>Welcome to your workspace</h1>
      <p className={styles.description}>
        A starting point for your career search. This demo has no connected
        profile, CV, job, or application data.
      </p>
    </header>

    <section aria-label="Career search metrics" className={styles.metrics}>
      {metrics.map(metric => (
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
        <FeedbackState
          message="Your activity will appear here when profile, CV, and job-search features are connected."
          status="empty"
          title="No recent activity"
        />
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

export default DashboardPage;
