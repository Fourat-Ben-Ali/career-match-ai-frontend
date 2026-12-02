import type { ReactElement } from "react";
import { ResetPasswordForm } from "components/password-recovery/reset-password-form/ResetPasswordForm.component";
import styles from "./ResetPassword.page.module.css";

export const ResetPasswordPage = (): ReactElement => (
  <section aria-labelledby="reset-password-heading" className={styles.page}>
    <p className={styles.eyebrow}>Account access</p>
    <h1 id="reset-password-heading">Choose a new password</h1>
    <p className={styles.description}>
      This demo does not verify a reset link or change a saved password. Use
      this form to preview password validation.
    </p>
    <ResetPasswordForm />
  </section>
);

export default ResetPasswordPage;
