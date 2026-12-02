import type { ReactElement } from "react";
import styles from "./LandingPageWorkflow.module.css";

const workflowSteps = [
  {
    description:
      "Bring together your experience, skills, and the kind of work you want to do next.",
    number: "01",
    title: "Start with your story",
  },
  {
    description:
      "Explore opportunities through the lens of your preferences and professional goals.",
    number: "02",
    title: "See what could fit",
  },
  {
    description:
      "Prepare your materials and keep your next steps clear as you move forward.",
    number: "03",
    title: "Make your next move",
  },
];

export const LandingPageWorkflow = (): ReactElement => (
  <section
    aria-labelledby="how-it-works-heading"
    className={styles.section}
    id="how-it-works"
  >
    <div className={styles.heading}>
      <p className={styles.eyebrow}>A clearer way forward</p>
      <h2 id="how-it-works-heading">Three steps. One focused workspace.</h2>
      <p>
        Keep your search connected from the first look at a role to the
        application you are ready to send.
      </p>
    </div>
    <ol className={styles.steps}>
      {workflowSteps.map((step, index) => (
        <li className={styles.step} key={step.number}>
          <div className={styles.stepTop}>
            <span className={styles.stepNumber}>{step.number}</span>
            {index < workflowSteps.length - 1 && (
              <span aria-hidden="true" className={styles.connector} />
            )}
          </div>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </li>
      ))}
    </ol>
  </section>
);
