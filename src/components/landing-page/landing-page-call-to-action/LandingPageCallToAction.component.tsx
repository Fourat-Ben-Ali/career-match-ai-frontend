import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { SharedButton } from "components/shared";
import styles from "./LandingPageCallToAction.module.css";

export const LandingPageCallToAction = (): ReactElement => {
  const navigate = useNavigate();

  return (
    <section
      aria-labelledby="landing-cta-heading"
      className={styles.callToAction}
    >
      <div>
        <p className={styles.eyebrow}>Your next step starts here</p>
        <h2 id="landing-cta-heading">Make room for work that fits.</h2>
        <p className={styles.description}>
          Create your account and bring a little more focus to your job search.
        </p>
      </div>
      <SharedButton
        appearance="secondary"
        icon="pi pi-arrow-up-right"
        label="Get started"
        onClick={() => navigate("/register")}
      />
    </section>
  );
};
