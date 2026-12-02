import type { ReactElement } from "react";
import { JobDiscoveryPanel } from "components/job-discovery/job-discovery-panel/JobDiscoveryPanel.component";
import styles from "./JobDiscovery.page.module.css";

export const JobDiscoveryPage = (): ReactElement => (
  <div className={styles.page}>
    <JobDiscoveryPanel />
  </div>
);

export default JobDiscoveryPage;
