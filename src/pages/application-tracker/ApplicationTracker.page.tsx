import type { ReactElement } from "react";
import { ApplicationTracker } from "components";
import styles from "./ApplicationTracker.page.module.css";

export const ApplicationTrackerPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Application tracker</p>
      <h1>Keep your next steps in view</h1>
      <p className={styles.description}>
        Organize the applications you track, update their status, and keep notes
        about each next step. Records stay in this browser.
      </p>
    </header>
    <ApplicationTracker />
  </div>
);

export default ApplicationTrackerPage;
