import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { SharedButton } from "components/shared";
import styles from "./LandingPageHero.module.css";

export const LandingPageHero = (): ReactElement => {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="landing-hero-heading" className={styles.hero}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>
          <span aria-hidden="true" />A more considered job search
        </p>
        <h1 className={styles.heading} id="landing-hero-heading">
          Find work that fits <span>your next move.</span>
        </h1>
        <p className={styles.description}>
          Bring your experience, opportunities, and applications together in one
          thoughtful workspace—so you can focus on the work that feels right for
          you.
        </p>
        <div className={styles.actions}>
          <SharedButton
            icon="pi pi-arrow-up-right"
            label="Create your account"
            onClick={() => navigate("/register")}
          />
          <a className={styles.secondaryAction} href="#how-it-works">
            See how it works
            <span aria-hidden="true" className="pi pi-arrow-down" />
          </a>
        </div>
        <p className={styles.note}>
          A clear path forward, with your experience at the center.
        </p>
      </div>

      <div aria-hidden="true" className={styles.visual}>
        <div className={styles.visualGlow} />
        <div className={styles.orbit}>
          <span className={`${styles.orbitNode} ${styles.orbitNodeProfile}`}>
            <span className="pi pi-user" />
          </span>
          <span className={`${styles.orbitNode} ${styles.orbitNodeDiscover}`}>
            <span className="pi pi-compass" />
          </span>
          <span className={`${styles.orbitNode} ${styles.orbitNodePrepare}`}>
            <span className="pi pi-file-edit" />
          </span>
          <div className={styles.orbitCenter}>
            <span className={styles.centerMark}>CM</span>
            <span className={styles.centerLabel}>Your next chapter</span>
          </div>
        </div>
        <div className={`${styles.floatingCard} ${styles.floatingCardTop}`}>
          <span className={`${styles.cardIcon} ${styles.profileIcon}`}>
            <span className="pi pi-user" />
          </span>
          <span>
            <strong>Your experience</strong>
            <small>Start with what makes you, you</small>
          </span>
        </div>
        <div className={`${styles.floatingCard} ${styles.floatingCardBottom}`}>
          <span className={`${styles.cardIcon} ${styles.opportunityIcon}`}>
            <span className="pi pi-compass" />
          </span>
          <span>
            <strong>Opportunities with purpose</strong>
            <small>Explore your next step</small>
          </span>
        </div>
      </div>
    </section>
  );
};
