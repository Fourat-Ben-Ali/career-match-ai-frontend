import type { AuthenticationState } from "./authentication.types";
const key = "careermatch.access";
export function token() {
  return sessionStorage.getItem(key);
}
export function clearSession() {
  sessionStorage.removeItem(key);
  localStorage.removeItem(key);
}
export function saveSession(value: string, remember = false) {
  if (!remember) localStorage.removeItem(key);
  sessionStorage.setItem(key, value);
  if (remember) localStorage.setItem(key, "remember");
}
export function getInitialAuthenticationState(): AuthenticationState {
  try {
    return { errorMessage: null, isAuthenticated: Boolean(token()) };
  } catch {
    return {
      errorMessage: "Session storage unavailable",
      isAuthenticated: false,
    };
  }
}
