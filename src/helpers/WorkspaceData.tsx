import { LoadingState } from "components/shared/loading-state/LoadingState";
import type { JobPreferences } from "types/job-preferences/JobPreferences.type";
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { api, cache, records } from "./api";
type Target = Pick<JobOpportunity, "id" | "title" | "company" | "skills">;
type RouteData = {
  preferences?: JobPreferences;
  bookmarks?: string[];
  job?: JobOpportunity;
  targets?: Target[];
};
import type { JobOpportunity } from "types/job-opportunities/JobOpportunity.type";

async function loadRoute(path: string, query: string) {
  const route = path.split("/")[2] || "";
  const id = path.split("/")[3];
  const context: RouteData = {};
  const tasks: Promise<() => void>[] = [];
  function request<T>(endpoint: string, commit: (data: T) => void) {
    tasks.push(api<T>(endpoint).then(data => () => commit(data)));
  }
  request("auth/me", () => {});
  if (["profile", "apply", "resume-builder"].includes(route))
    request("profile", (p: { fullName: string }) => {
      if (p.fullName) cache("candidate-profile", p);
    });
  if (["preferences", "discovery", "opportunities"].includes(route))
    request("preferences", (p: JobPreferences) => {
      context.preferences = p;
      cache("job-preferences", p);
    });
  if (route === "opportunities" && !id)
    request("bookmarks", (m: { ids: string[] }) => {
      context.bookmarks = m.ids;
      cache("job-opportunity-bookmarks", m.ids);
    });
  if (route === "applications" || route === "apply")
    request("applications", a => cache("application-tracker", a));
  if (route === "applications" || route === "apply")
    request("applications/simulated", a => cache("simulated-applications", a));
  if (["resume-builder", "templates"].includes(route))
    request(
      "templates",
      (lib: { templates: unknown[]; defaultTemplateId: string }) =>
        cache("latex-template-library", {
          customTemplates: lib.templates,
          defaultTemplateId: lib.defaultTemplateId,
        }),
    );
  if (id && ["opportunities", "apply"].includes(route))
    request(
      "opportunities/" + encodeURIComponent(id),
      (item: JobOpportunity) => {
        context.job = item;
      },
    );
  if (route === "resume-builder") {
    tasks.push(
      (async () => {
        const target = new URLSearchParams(query).get("job");
        const items = await api<Target[]>("resume-targets");
        items.unshift({
          id: "general",
          title: "General CV",
          company: "No job required",
          skills: [],
        });
        if (target)
          items.sort(
            (a, b) => Number(b.id === target) - Number(a.id === target),
          );
        return () => {
          context.targets = items;
        };
      })(),
    );
  }
  return { commits: await Promise.all(tasks), context };
}
function Loader({ path, query }: { path: string; query: string }) {
  const [data, setData] = useState<RouteData>({});
  const [status, setStatus] = useState<string | null>(null);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    const sync = (event: StorageEvent) => {
      if (event.key === "careermatch.access" || event.key === null)
        location.reload();
    };
    window.addEventListener("storage", sync);
    loadRoute(path, query)
      .then(({ commits, context }) => {
        if (!active) return;
        records.clear();
        for (const commit of commits) commit();
        setData(context);
        setStatus("");
      })
      .catch(error => {
        if (active) setStatus(String(error));
      });
    return () => {
      active = false;
      window.removeEventListener("storage", sync);
      records.clear();
    };
  }, [path, query, attempt]);
  if (status === null)
    return (
      <LoadingState
        label={
          document.documentElement.lang === "fr"
            ? "Chargement de votre espace"
            : "Loading your workspace"
        }
      />
    );
  return status ? (
    <div role="alert">
      {status}{" "}
      <button
        onClick={() => {
          setStatus(null);
          retry(n => n + 1);
        }}
      >
        Retry
      </button>
    </div>
  ) : (
    <Outlet context={data} />
  );
}
export function WorkspaceData() {
  const { pathname, search } = useLocation();
  return <Loader key={pathname + search} path={pathname} query={search} />;
}
