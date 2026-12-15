import type { ReactElement } from "react";
import { ForgotPasswordForm } from "components/password-recovery/forgot-password-form/ForgotPasswordForm.component";
import styles from "./ForgotPassword.page.module.css";

export const ForgotPasswordPage = (): ReactElement => (
  <section aria-labelledby="forgot-password-heading" className={styles.page}>
    <p className={styles.eyebrow}>Account access</p>
    <h1 id="forgot-password-heading">Forgot your password?</h1>
    <p className={styles.description}>
      Request a password reset link by email.
    </p>
    <ForgotPasswordForm />
  </section>
);

export default ForgotPasswordPage;
