import type { ReactElement } from "react";
import { Link, Outlet } from "react-router-dom";
import { ResponsiveNavigation } from "../../navigation/ResponsiveNavigation.component";
import styles from "./PublicLayout.module.css";

const navigationItems = [
  { label: "Sign in", to: "/login" },
  { label: "Create account", to: "/register" },
];

export const PublicLayout = (): ReactElement => (
  <div className={styles.layout}>
    <a className={styles.skipLink} href="#main-content">
      Skip to content
    </a>
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <Link aria-label="CareerMatch AI home" className={styles.brand} to="/">
          <span aria-hidden="true" className={styles.brandMark}>
            CM
          </span>
          <span>
            CareerMatch <strong>AI</strong>
          </span>
        </Link>
        <ResponsiveNavigation
          ariaLabel="Main navigation"
          items={navigationItems}
        />
      </div>
    </header>
    <main className={styles.main} id="main-content">
      <Outlet />
    </main>
    <footer className={styles.footer}>
      <span>CareerMatch AI</span>
      <span>Find a role that fits your next chapter.</span>
    </footer>
  </div>
);
