import { LoadingState } from "components/shared/loading-state/LoadingState";
import { useState, useEffect, type FormEvent } from "react";
import { api } from "helpers/api";
import { clearSession } from "app-state/authentication/authentication.storage";
import styles from "./Settings.module.css";
type User = {
  firstName: string;
  lastName: string;
  email: string;
  settings: { language: string; privacy: { privateProfile?: boolean } };
};
type Inbox = {
  items: {
    title: string;
    message: string;
    id: string;
    readAt: string | null;
  }[];
  unreadCount: number;
};
export function Account() {
  const [user, setUser] = useState<User>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    api<User>("account")
      .then(setUser)
      .catch(e => setMessage(String(e)));
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (
      form.name === "delete" &&
      !confirm(
        "Permanently delete your account, CVs, applications and all saved settings?",
      )
    )
      return;
    setMessage("Saving...");
    try {
      if (form.name === "profile") {
        const updated = await api<User>("account", "PATCH", {
          ...data,
          privateProfile: !!data.privateProfile,
        });
        if (updated.email === user?.email) {
          document.documentElement.lang = updated.settings.language;
          window.dispatchEvent(new Event("account-language"));
          setUser(updated);
          setMessage(
            updated.settings.language === "fr"
              ? "Profil enregistré"
              : "Profile saved",
          );
          return;
        }
      } else if (form.name === "password")
        await api("account/password", "PATCH", data);
      else await api("account", "DELETE", data);
      clearSession();
      location.replace("/login");
    } catch (e) {
      setMessage(String(e));
    }
  }
  return (
    <div className={styles.page}>
      <h1>
        {user?.settings.language === "fr"
          ? "Paramètres du compte"
          : "Account settings"}
      </h1>
      {!user && !message ? (
        <LoadingState label="Loading your account" />
      ) : (
        <p role="status">{message}</p>
      )}
      {user && (
        <>
          <form name="profile" onSubmit={submit}>
            <h2>
              {user.settings.language === "fr"
                ? "Informations personnelles"
                : "Personal details"}
            </h2>
            <label>
              {user.settings.language === "fr" ? "Prénom" : "First name"}
              <input name="firstName" required defaultValue={user.firstName} />
            </label>
            <label>
              {user.settings.language === "fr" ? "Nom" : "Last name"}
              <input name="lastName" required defaultValue={user.lastName} />
            </label>
            <label>
              {user.settings.language === "fr" ? "Adresse e-mail" : "Email"}
              <input
                type="email"
                name="email"
                required
                defaultValue={user.email}
              />
            </label>
            <label>
              {user.settings.language === "fr"
                ? "Confirmez votre mot de passe pour changer votre adresse e-mail"
                : "Confirm password to change email"}
              <input
                type="password"
                name="currentPassword"
                autoComplete="current-password"
              />
            </label>
            <label>
              {user.settings.language === "fr"
                ? "Langue de navigation"
                : "Navigation language"}
              <select name="language" defaultValue={user.settings.language}>
                <option value="en">English</option>
                <option value="fr">French</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                name="privateProfile"
                defaultChecked={user.settings.privacy.privateProfile ?? true}
              />{" "}
              {user.settings.language === "fr"
                ? "Préférer un profil privé. Seul votre compte peut consulter vos documents et votre profil, quel que soit ce réglage."
                : "Prefer a private profile. Only your account can access your documents and profile in either setting."}
            </label>
            <button>
              {user.settings.language === "fr" ? "Enregistrer" : "Save details"}
            </button>
          </form>
          <form name="password" onSubmit={submit}>
            <h2>
              {user.settings.language === "fr"
                ? "Modifier le mot de passe"
                : "Change password"}
            </h2>
            <label>
              {user.settings.language === "fr"
                ? "Mot de passe actuel"
                : "Current password"}
              <input type="password" name="currentPassword" required />
            </label>
            <label>
              {user.settings.language === "fr"
                ? "Nouveau mot de passe"
                : "New password"}
              <input
                type="password"
                name="newPassword"
                required
                minLength={8}
              />
            </label>
            <button>Change password and sign out</button>
          </form>
          <form name="delete" onSubmit={submit}>
            <h2>
              {user.settings.language === "fr"
                ? "Supprimer le compte"
                : "Delete account"}
            </h2>
            <p>This permanently removes all your saved records.</p>
            <label>
              {user.settings.language === "fr"
                ? "Confirmez le mot de passe"
                : "Confirm password"}
              <input type="password" name="password" required />
            </label>
            <button>
              {user.settings.language === "fr"
                ? "Supprimer le compte"
                : "Delete account"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
export function Notifications() {
  const [inbox, setInbox] = useState<Inbox>();
  const [prefs, setPrefs] = useState<Record<string, boolean>>();
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    let active = true;
    Promise.all([
      api<Inbox>("notifications?status=" + filter),
      api<Record<string, boolean>>("notification-preferences"),
    ])
      .then(([list, settings]) => {
        if (active) {
          setInbox(list);
          setPrefs(settings);
        }
      })
      .catch(e => setMessage(String(e)));
    return () => {
      active = false;
    };
  }, [filter]);
  async function mark(id?: string) {
    try {
      await api(
        id ? "notifications/" + id + "/read" : "notifications/read-all",
        id ? "PATCH" : "POST",
      );
      setInbox(await api<Inbox>("notifications?status=" + filter));
    } catch (e) {
      setMessage(String(e));
    }
  }
  return (
    <div className={styles.page}>
      <h1>Notifications</h1>
      {!inbox && !message ? (
        <LoadingState label="Loading notifications" />
      ) : (
        <p role="status">{message}</p>
      )}
      {inbox && (
        <section>
          <h2>{inbox.unreadCount} unread</h2>
          <select
            aria-label="Filter notifications"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="unread">Unread</option>
          </select>
          <button onClick={() => void mark()}>Mark all read</button>
          {!inbox.items.length && <p>No notifications here yet.</p>}
          {inbox.items.map(item => (
            <article key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.message}</p>
              {!item.readAt && (
                <button onClick={() => void mark(item.id)}>Mark read</button>
              )}
            </article>
          ))}
        </section>
      )}
      {prefs && (
        <section>
          <h2>Notification preferences</h2>
          {Object.entries(prefs).map(([key, enabled]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={enabled}
                onChange={() => setPrefs({ ...prefs, [key]: !enabled })}
              />{" "}
              {key}
            </label>
          ))}
          <button
            onClick={() =>
              void api("notification-preferences", "PUT", prefs)
                .then(() => setMessage("Preferences saved"))
                .catch(e => setMessage(String(e)))
            }
          >
            Save preferences
          </button>
        </section>
      )}
    </div>
  );
}
