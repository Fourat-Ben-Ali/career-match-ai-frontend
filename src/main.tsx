import { api } from "helpers/api";
import { signInSucceeded } from "./redux/authentication/authentication.slice";
import {
  saveSession,
  token,
  clearSession,
} from "./redux/authentication/authentication.storage";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { PrimeReactProvider } from "primereact/api";
import App from "./App.tsx";
import { store } from "./redux/store";
import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "./index.css";

async function start() {
  try {
    if (!token() && localStorage.getItem("careermatch.access") === "remember") {
      const session = await api<{ accessToken: string }>(
        "auth/session",
        "POST",
      );
      saveSession(session.accessToken, true);
      store.dispatch(signInSucceeded());
    }
  } catch {
    try {
      clearSession();
    } catch {
      /* Browser storage disabled */
    }
  }
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Provider store={store}>
        <PrimeReactProvider>
          <App />
        </PrimeReactProvider>
      </Provider>
    </StrictMode>,
  );
}
void start();
