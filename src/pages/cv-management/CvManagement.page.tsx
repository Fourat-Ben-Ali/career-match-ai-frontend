import type { ReactElement } from "react";
import { CvManagement } from "../../components/cv-management/cv-management/CvManagement.component";
import styles from "./CvManagement.page.module.css";

export const CvManagementPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Career documents</p>
      <h1>CV management</h1>
      <p className={styles.description}>
        Preview a CV and review editable sample details. This local demo does
        not upload, store, or extract information from your document.
      </p>
    </header>
    <CvManagement />
  </div>
);

export default CvManagementPage;
