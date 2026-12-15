import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { api, cache, records } from "./api";
import { sampleJobOpportunities } from "./job-opportunities/jobOpportunityData";
export function WorkspaceData() {
  const [status, setStatus] = useState("Loading your workspace...");
  useEffect(() => {
    let active = true;
    const sync = (event: StorageEvent) => {
      if (event.key === "careermatch.access" || event.key === null)
        location.reload();
    };
    window.addEventListener("storage", sync);
    Promise.all([
      api("auth/me"),
      api<{ fullName: string }>("profile"),
      api<{ jobTitles: string[] }>("preferences"),
      api<{ ids: string[] }>("bookmarks"),
      api("applications"),
      api("applications/simulated"),
      api<{ templates: unknown[]; defaultTemplateId: string }>("templates"),
      api<{ items: typeof sampleJobOpportunities }>("opportunities?limit=50"),
    ])
      .then(([, profile, prefs, marks, apps, sims, library, jobs]) => {
        if (!active) return;
        records.clear();
        if (profile.fullName) cache("candidate-profile", profile);
        if (prefs.jobTitles.length) cache("job-preferences", prefs);
        cache("job-opportunity-bookmarks", marks.ids);
        cache("application-tracker", apps);
        cache("simulated-applications", sims);
        cache("latex-template-library", {
          customTemplates: library.templates,
          defaultTemplateId: library.defaultTemplateId,
        });
        sampleJobOpportunities.splice(
          0,
          sampleJobOpportunities.length,
          ...jobs.items,
        );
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
  }, []);
  return status ? (
    <div role="status">
      {status}{" "}
      {status !== "Loading your workspace..." && (
        <button onClick={() => location.reload()}>Retry</button>
      )}
    </div>
  ) : (
    <Outlet />
  );
}
