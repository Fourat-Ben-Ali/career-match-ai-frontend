import type { ReactElement } from "react";
import { ResumeBuilder } from "components/resume-builder/resume-builder/ResumeBuilder.component";
import styles from "./ResumeBuilder.page.module.css";

export const ResumeBuilderPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Resume studio</p>
      <h1>AI resume builder</h1>
      <p className={styles.description}>
        Create a role-focused draft from your saved profile, review every
        change, and approve a PDF for download.
      </p>
    </header>
    <ResumeBuilder />
  </div>
);

export default ResumeBuilderPage;
