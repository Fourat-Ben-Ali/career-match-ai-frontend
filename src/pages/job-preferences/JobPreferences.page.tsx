import type { ReactElement } from "react";
import { JobPreferencesForm } from "components/job-preferences/job-preferences-form/JobPreferencesForm.component";
import styles from "./JobPreferences.page.module.css";

export const JobPreferencesPage = (): ReactElement => (
  <div className={styles.page}>
    <JobPreferencesForm />
  </div>
);

export default JobPreferencesPage;
