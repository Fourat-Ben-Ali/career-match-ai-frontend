import type { ReactElement } from "react";
import { LandingPageCallToAction } from "components/landing-page/landing-page-call-to-action/LandingPageCallToAction.component";
import { LandingPageFeatures } from "components/landing-page/landing-page-features/LandingPageFeatures.component";
import { LandingPageHero } from "components/landing-page/landing-page-hero/LandingPageHero.component";
import { LandingPageWorkflow } from "components/landing-page/landing-page-workflow/LandingPageWorkflow.component";
import styles from "./LandingPage.page.module.css";

export const LandingPage = (): ReactElement => (
  <div className={styles.page}>
    <LandingPageHero />
    <LandingPageFeatures />
    <LandingPageWorkflow />
    <LandingPageCallToAction />
  </div>
);

export default LandingPage;
