import type { ReactElement } from "react";
import { JobOpportunityDetails } from "components";
import styles from "./JobOpportunities.page.module.css";

export const JobOpportunityDetailsPage = (): ReactElement => (
  <div className={styles.page}>
    <JobOpportunityDetails />
  </div>
);

export default JobOpportunityDetailsPage;
