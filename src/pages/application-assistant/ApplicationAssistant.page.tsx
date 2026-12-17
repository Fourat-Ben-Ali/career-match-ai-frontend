import type { ReactElement } from "react";
import { ApplicationAssistant } from "components/application-assistant/application-assistant/ApplicationAssistant.component";
import styles from "./ApplicationAssistant.page.module.css";

export const ApplicationAssistantPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Application assistant</p>
      <h1>Prepare your next step</h1>
      <p className={styles.description}>
        Review the opportunity and your preparation before choosing whether to
        continue. You choose when to submit on the employer’s website.
      </p>
    </header>
    <ApplicationAssistant />
  </div>
);

export default ApplicationAssistantPage;
