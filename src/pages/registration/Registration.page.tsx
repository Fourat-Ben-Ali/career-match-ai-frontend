import type { ReactElement } from "react";
import { RegistrationForm } from "components/registration/registration-form/RegistrationForm.component";
import styles from "./Registration.page.module.css";

export const RegistrationPage = (): ReactElement => (
  <section aria-labelledby="registration-heading" className={styles.page}>
    <p className={styles.eyebrow}>Start with your story</p>
    <h1 id="registration-heading">Create your account</h1>
    <p className={styles.description}>
      Set up your space for a more focused, more personal job search.
    </p>
    <RegistrationForm />
  </section>
);

export default RegistrationPage;
