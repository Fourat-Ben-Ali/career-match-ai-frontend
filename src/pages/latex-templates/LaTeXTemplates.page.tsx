import type { ReactElement } from "react";
import { LaTeXTemplateManager } from "components/latex-templates/latex-template-manager/LaTeXTemplateManager.component";
import styles from "./LaTeXTemplates.page.module.css";

export const LaTeXTemplatesPage = (): ReactElement => (
  <div className={styles.page}>
    <header className={styles.pageHeader}>
      <p className={styles.eyebrow}>Resume design</p>
      <h1>LaTeX templates</h1>
      <p className={styles.description}>
        Choose a starter template, upload your own source, and set a default for
        future resume work. Personal templates stay in your account.
      </p>
    </header>
    <LaTeXTemplateManager />
  </div>
);

export default LaTeXTemplatesPage;
