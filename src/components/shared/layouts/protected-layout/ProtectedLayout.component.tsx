import { useState, useEffect } from "react";
import { WorkspaceData } from "helpers/WorkspaceData";
import { api } from "helpers/api";
import type { ReactElement } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FeedbackState } from "../../feedback-state/FeedbackState.component";
import SharedButton from "../../button/SharedButton.component";
import { ResponsiveNavigation } from "../../navigation/ResponsiveNavigation.component";
import {
  setAuthenticationError,
  signOutSucceeded,
} from "app-state/authentication/authentication.slice";
import { clearSession } from "app-state/authentication/authentication.storage";
import { useAppDispatch, useAppSelector } from "app-state/hooks";
import styles from "./ProtectedLayout.module.css";

const navigationItems = [
  { label: "Notifications", to: "/app/notifications" },
  { label: "Settings", to: "/app/account" },
  { label: "Overview", to: "/app" },
  { label: "Profile", to: "/app/profile" },
  { label: "CV", to: "/app/cv" },
  { label: "Templates", to: "/app/templates" },
  { label: "Resume Builder", to: "/app/resume-builder" },
  { label: "Preferences", to: "/app/preferences" },
  { label: "Discovery", to: "/app/discovery" },
  { label: "Opportunities", to: "/app/opportunities" },
  { label: "Applications", to: "/app/applications" },
];

export const ProtectedLayout = (): ReactElement => {
  const [fr, setFr] = useState(false);
  useEffect(() => {
    let active = true;
    const apply = (lang: string) => {
      setFr(lang === "fr");
      document.documentElement.lang = lang === "fr" ? "fr" : "en";
    };
    const sync = () => apply(document.documentElement.lang);
    window.addEventListener("account-language", sync);
    api<{ settings: { language: string } }>("account")
      .then(a => {
        if (active) apply(a.settings.language);
      })
      .catch(() => {});
    return () => {
      active = false;
      window.removeEventListener("account-language", sync);
      document.documentElement.lang = "en";
    };
  }, []);
  const labels = [
    "Notifications",
    "Paramètres",
    "Accueil",
    "Profil",
    "CV",
    "Modèles",
    "Créer un CV",
    "Préférences",
    "Recherche",
    "Offres",
    "Candidatures",
  ];
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const authenticationError = useAppSelector(state => state.auth.errorMessage);

  const handleSignOut = async (): Promise<void> => {
    try {
      await api("auth/logout", "POST").catch(() => undefined);
      clearSession();
      dispatch(signOutSucceeded());
      navigate("/login", { replace: true });
    } catch (error) {
      if (error instanceof DOMException) {
        dispatch(
          setAuthenticationError(
            "The browser could not clear your session. Check your storage settings and try again.",
          ),
        );
        return;
      }

      throw error;
    }
  };

  if (!isAuthenticated) {
    return <Navigate replace to="/login" />;
  }

  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#main-content">
        {fr ? "Aller au contenu" : "Skip to content"}
      </a>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link
            aria-label="CareerMatch AI workspace"
            className={styles.brand}
            to="/app"
          >
            <span aria-hidden="true" className={styles.brandMark}>
              CM
            </span>
            <span>
              CareerMatch <strong>AI</strong>
            </span>
          </Link>
          <div className={styles.headerActions}>
            <ResponsiveNavigation
              ariaLabel="Workspace navigation"
              items={
                fr
                  ? navigationItems.map((item, i) => ({
                      ...item,
                      label: labels[i],
                    }))
                  : navigationItems
              }
            />
            <SharedButton
              appearance="secondary"
              className={styles.signOutButton}
              label={fr ? "Déconnexion" : "Sign out"}
              onClick={handleSignOut}
            />
          </div>
        </div>
      </header>
      <main className={styles.main} id="main-content">
        {authenticationError && (
          <FeedbackState
            message={authenticationError}
            status="error"
            title="Sign-out unavailable"
          />
        )}
        <WorkspaceData />
      </main>
    </div>
  );
};
