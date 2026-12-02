import type { AuthenticationState } from "./authentication.types";

const storageKey = "careermatch-ai.mock-authenticated";
const storedValue = "true";

export const getInitialAuthenticationState = (): AuthenticationState => {
  try {
    if (window.localStorage.getItem(storageKey) === storedValue) {
      return {
        errorMessage: null,
        isAuthenticated: true,
      };
    }

    if (window.sessionStorage.getItem(storageKey) === storedValue) {
      return {
        errorMessage: null,
        isAuthenticated: true,
      };
    }

    return {
      errorMessage: null,
      isAuthenticated: false,
    };
  } catch (error) {
    if (error instanceof DOMException) {
      return {
        errorMessage:
          "The browser could not read the saved demo sign-in. Check your storage settings and try again.",
        isAuthenticated: false,
      };
    }

    throw error;
  }
};

export const saveMockAuthentication = (
  rememberMe: boolean,
): void => {
  const storage = rememberMe ? window.localStorage : window.sessionStorage;
  storage.setItem(storageKey, storedValue);
};

export const clearMockAuthentication = (): void => {
  window.localStorage.removeItem(storageKey);
  window.sessionStorage.removeItem(storageKey);
};
