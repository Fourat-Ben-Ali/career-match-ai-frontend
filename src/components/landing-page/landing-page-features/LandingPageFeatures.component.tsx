import type { ReactElement } from "react";
import styles from "./LandingPageFeatures.module.css";

const featureHighlights = [
  {
    description:
      "Keep your search centered on the skills, interests, and working style that matter to you.",
    icon: "pi pi-compass",
    title: "Explore roles with purpose",
  },
  {
    description:
      "Bring your experience and each role's needs together as you prepare for your next opportunity.",
    icon: "pi pi-file-edit",
    title: "Make every application personal",
  },
  {
    description:
      "Keep the important details and next steps in view, from discovery through follow-up.",
    icon: "pi pi-check-square",
    title: "Move forward with clarity",
  },
];

export const LandingPageFeatures = (): ReactElement => (
  <section aria-labelledby="landing-features-heading" className={styles.section}>
    <div className={styles.sectionHeading}>
      <p className={styles.eyebrow}>Your search, thoughtfully organized</p>
      <h2 id="landing-features-heading">
        A job search that works around <span>you.</span>
      </h2>
      <p>
        Find the pieces you need for your next move in one place, without losing
        sight of what makes a role right for you.
      </p>
    </div>
    <div className={styles.featureGrid}>
      {featureHighlights.map((feature, index) => (
        <article className={styles.featureCard} key={feature.title}>
          <span aria-hidden="true" className={`${feature.icon} ${styles.icon}`} />
          <span className={styles.number}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3>{feature.title}</h3>
          <p>{feature.description}</p>
        </article>
      ))}
    </div>
  </section>
);
