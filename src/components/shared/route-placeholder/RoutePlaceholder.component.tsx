import type { ReactElement } from "react";
import type { RoutePlaceholderProps } from "types";
import { FeedbackState } from "../feedback-state/FeedbackState.component";
import styles from "./RoutePlaceholder.module.css";

export const RoutePlaceholder = ({
  featureName,
  featureNumber,
}: RoutePlaceholderProps): ReactElement => (
  <div className={styles.placeholder}>
    <p className={styles.eyebrow}>
      {featureNumber > 0
        ? `Feature ${String(featureNumber).padStart(2, "0")}`
        : "CareerMatch AI"}
    </p>
    <FeedbackState
      message={
        featureNumber > 0
          ? `${featureName} is planned and will be added in its feature phase.`
          : "The page you requested does not exist. Use the navigation to continue."
      }
      status="empty"
      title={featureNumber > 0 ? `${featureName} is coming soon` : featureName}
    />
  </div>
);
