import type { ReactElement } from "react";
import { JobOpportunitiesPanel } from "components/job-opportunities/job-opportunities-panel/JobOpportunitiesPanel.component";
import styles from "./JobOpportunities.page.module.css";

export const JobOpportunitiesPage = (): ReactElement => (
  <div className={styles.page}>
    <JobOpportunitiesPanel />
  </div>
);

export default JobOpportunitiesPage;
