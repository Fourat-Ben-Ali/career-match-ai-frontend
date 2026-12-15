import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { LoginForm } from "components/login/login-form/LoginForm.component";
import { useAppSelector } from "app-state/hooks";
import styles from "./Login.page.module.css";

export const LoginPage = (): ReactElement => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate replace to="/app" />;
  }

  return (
    <section aria-labelledby="login-heading" className={styles.page}>
      <p className={styles.eyebrow}>Welcome back</p>
      <h1 id="login-heading">Sign in to your account</h1>
      <p className={styles.description}>
        Use your registered email and password.
      </p>
      <LoginForm />
    </section>
  );
};

export default LoginPage;
