import type { ReactElement } from "react";
import { ApplicationTracker } from "components/application-tracker/application-tracker/ApplicationTracker.component";
import styles from "./ApplicationTracker.page.module.css";

export const ApplicationTrackerPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Application tracker</p>
      <h1>Keep your next steps in view</h1>
      <p className={styles.description}>
        Organize the applications you track, update their status, and keep notes
        about each next step. Records stay in your account.
      </p>
    </header>
    <ApplicationTracker />
  </div>
);

export default ApplicationTrackerPage;
