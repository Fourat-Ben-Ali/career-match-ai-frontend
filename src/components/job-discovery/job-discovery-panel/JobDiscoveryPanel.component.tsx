import { api } from "helpers/api";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { FeedbackState } from "components/shared/feedback-state/FeedbackState.component";
import SharedButton from "components/shared/button/SharedButton.component";
import { runJobDiscoverySimulation } from "helpers/job-discovery/jobDiscoverySimulation";
import {
  loadJobPreferences,
  type JobPreferencesLoadResult,
} from "helpers/job-preferences/jobPreferences.storage";
import type {
  ContractType,
  DiscoveryFrequency,
  ExperienceLevel,
  SalaryCurrency,
  WorkMode,
} from "types/job-preferences/JobPreferences.type";
import type {
  JobDiscoveryAsyncState,
  JobDiscoveryOperation,
  JobDiscoveryProgress,
  JobDiscoverySourceAvailability,
  JobDiscoverySourceConnection,
  JobDiscoverySource,
} from "types/job-discovery/JobDiscovery.type";
import styles from "./JobDiscoveryPanel.component.module.css";

const sources: JobDiscoverySource[] = [
  {
    availability: "unknown",
    connection: "not-connected",
    description: "Company career pages grouped as a source category.",
    id: "company-sites",
    label: "Company career sites",
  },
  {
    availability: "unknown",
    connection: "not-connected",
    description: "General job listing platforms grouped as a source category.",
    id: "job-platforms",
    label: "Job listing platforms",
  },
  {
    availability: "unknown",
    connection: "not-connected",
    description: "Public employment listings grouped as a source category.",
    id: "public-listings",
    label: "Public employment listings",
  },
];

const availabilityLabels: Record<JobDiscoverySourceAvailability, string> = {
  unknown: "Availability unknown",
};

const connectionLabels: Record<JobDiscoverySourceConnection, string> = {
  "not-connected": "Not connected",
};

const contractLabels: Record<ContractType, string> = {
  contract: "Contract",
  "full-time": "Full-time",
  internship: "Internship",
  "part-time": "Part-time",
  temporary: "Temporary",
};

const experienceLabels: Record<ExperienceLevel, string> = {
  any: "Any level",
  entry: "Entry level",
  executive: "Executive",
  lead: "Lead / manager",
  mid: "Mid-level",
  senior: "Senior",
};

const frequencyLabels: Record<DiscoveryFrequency, string> = {
  daily: "Daily",
  never: "Never",
  weekly: "Weekly",
};

const workModeLabels: Record<WorkMode, string> = {
  "on-site": "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

const initialOperationState: JobDiscoveryAsyncState = { status: "idle" };

const formatSalary = (
  minimum: number | null,
  maximum: number | null,
  currency: SalaryCurrency,
): string => {
  const formatAmount = (amount: number): string =>
    `${currency} ${amount.toLocaleString("en-US")}`;

  if (minimum === null && maximum === null) {
    return "Not specified";
  }

  if (minimum === null && maximum !== null) {
    return `Up to ${formatAmount(maximum)}`;
  }

  if (maximum === null && minimum !== null) {
    return `From ${formatAmount(minimum)}`;
  }

  if (minimum === null || maximum === null) {
    return "Not specified";
  }

  return `${formatAmount(minimum)}–${formatAmount(maximum)}`;
};

const formatList = <T extends string>(
  values: T[],
  labels: Record<T, string>,
  emptyLabel: string,
): string =>
  values.length ? values.map(value => labels[value]).join(", ") : emptyLabel;

export const JobDiscoveryPanel = (): ReactElement => {
  const [loadResult, setLoadResult] = useState<JobPreferencesLoadResult | null>(
    null,
  );
  const [sourceMessage, setSourceMessage] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>(() =>
    sources.map(source => source.id),
  );
  const [discoveryState, setDiscoveryState] = useState<JobDiscoveryAsyncState>(
    initialOperationState,
  );
  const [synchronizationState, setSynchronizationState] =
    useState<JobDiscoveryAsyncState>(initialOperationState);
  const operationController = useRef<AbortController | null>(null);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    void api<{ sources: string[] }>("discovery/sources")
      .then(config => {
        if (isMounted.current) setSelectedSourceIds(config.sources);
      })
      .catch(e => setLoadError(String(e)));
    const loadingFrame = window.requestAnimationFrame(() => {
      try {
        setLoadResult(loadJobPreferences());
      } catch {
        setLoadError(
          "An unexpected error prevented saved preferences from loading. Refresh this page and try again.",
        );
      }
    });

    return () => {
      isMounted.current = false;
      window.cancelAnimationFrame(loadingFrame);
      operationController.current?.abort();
      operationController.current = null;
    };
  }, []);

  const isBusy =
    discoveryState.status === "running" ||
    synchronizationState.status === "running";

  const setOperationState = (
    operation: JobDiscoveryOperation,
    state: JobDiscoveryAsyncState,
  ): void => {
    if (operation === "discovery") {
      setDiscoveryState(state);
    } else {
      setSynchronizationState(state);
    }
  };

  const handleSourceChange = (sourceId: string, isSelected: boolean): void => {
    setSelectedSourceIds(current =>
      isSelected
        ? [...current, sourceId]
        : current.filter(id => id !== sourceId),
    );
    setDiscoveryState(initialOperationState);
    setSynchronizationState(initialOperationState);
  };

  const startSimulation = async (
    operation: JobDiscoveryOperation,
  ): Promise<void> => {
    if (!loadResult) {
      return;
    }

    if (
      operation === "synchronization" &&
      discoveryState.status !== "completed"
    ) {
      setSynchronizationState({
        message:
          "Complete a mock discovery run before simulating synchronization.",
        status: "error",
      });
      return;
    }

    const validationError = loadResult.errorMessage
      ? "Saved preferences could not be verified. Resolve the storage error above before starting a simulation."
      : !loadResult.preferences.discovery.enabled
        ? "Job discovery is disabled in your saved preferences."
        : loadResult.preferences.jobTitles.length === 0
          ? "No saved job titles were found. Add and save a job title before starting a mock run."
          : selectedSourceIds.length === 0
            ? "Select at least one source category to include in this mock run."
            : null;

    if (validationError) {
      setOperationState(operation, {
        message: validationError,
        status: "error",
      });
      return;
    }

    operationController.current?.abort();
    const controller = new AbortController();
    operationController.current = controller;
    if (operation === "discovery") {
      setSynchronizationState(initialOperationState);
    }
    setOperationState(operation, {
      message: "Starting simulation",
      percent: 0,
      status: "running",
    });

    try {
      let runId = "";
      if (operation === "discovery") {
        await api("discovery/sources", "PUT", {
          sources: selectedSourceIds,
          frequency: loadResult.preferences.discovery.frequency,
        });
        const run = await api<{ id: string }>("discovery/runs", "POST");
        runId = run.id;
        const cancel = () =>
          void api("discovery/runs/" + run.id + "/cancel", "POST").catch(e =>
            setLoadError(String(e)),
          );
        if (controller.signal.aborted) {
          cancel();
          throw new Error("Cancelled");
        }
        controller.signal.addEventListener("abort", cancel, { once: true });
      }
      await runJobDiscoverySimulation(
        operation,
        controller.signal,
        (progress: JobDiscoveryProgress) => {
          if (isMounted.current && !controller.signal.aborted) {
            setOperationState(operation, {
              ...progress,
              status: "running",
            });
          }
        },
      );

      if (runId && !controller.signal.aborted) {
        const result = await api<{ status: string }>("discovery/runs/" + runId);
        if (result.status !== "completed")
          throw new Error("Run " + result.status);
      }
      if (isMounted.current && !controller.signal.aborted) {
        setOperationState(operation, {
          message:
            operation === "discovery"
              ? "Mock run complete. No external search occurred and no real job results were retrieved."
              : "Synchronization simulation complete. No data was uploaded, downloaded, or transferred.",
          status: "completed",
        });
      }
    } catch (error) {
      if (!isMounted.current || operationController.current !== controller) {
        return;
      }

      setOperationState(
        operation,
        controller.signal.aborted
          ? {
              message:
                "Simulation cancelled. No external search or data transfer occurred.",
              status: "cancelled",
            }
          : {
              message:
                error instanceof Error
                  ? `The simulation could not finish: ${error.message}`
                  : "The simulation could not finish because of an unexpected error.",
              status: "error",
            },
      );
    } finally {
      if (operationController.current === controller) {
        operationController.current = null;
      }
    }
  };

  const cancelSimulation = (): void => {
    operationController.current?.abort();
  };

  if (loadError) {
    return (
      <div className={styles.panel}>
        <FeedbackState
          message={loadError}
          status="error"
          title="Preferences unavailable"
        />
      </div>
    );
  }

  if (!loadResult) {
    return (
      <div className={styles.panel}>
        <FeedbackState
          message="Reading your saved job preferences from your account."
          status="loading"
          title="Loading job discovery"
        />
      </div>
    );
  }

  const preferences = loadResult.preferences;
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Job discovery</p>
        <h1>Explore your search setup</h1>
        <p className={styles.intro}>
          Review your saved search preferences, choose source categories for a
          local simulation, and preview progress. This demo performs no real
          external search and returns no real job listings.
        </p>
      </header>

      <aside aria-label="Simulation disclosure" className={styles.disclosure}>
        <i aria-hidden="true" className="pi pi-info-circle" />
        <p>
          <strong>Simulation only.</strong> No job sites or services are
          contacted. Source availability cannot be checked here, and all
          categories below are shown as not connected.
        </p>
      </aside>

      {loadResult.errorMessage && (
        <FeedbackState
          message={loadResult.errorMessage}
          status="error"
          title="Saved preferences could not be read"
        />
      )}

      <section aria-labelledby="preferences-heading" className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.eyebrow}>Your account</p>
            <h2 id="preferences-heading">Saved search preferences</h2>
          </div>
        </div>
        <dl className={styles.preferenceGrid}>
          <div className={styles.preferenceItem}>
            <dt>Job titles</dt>
            <dd>
              {preferences.jobTitles.length
                ? preferences.jobTitles.join(", ")
                : "No job titles saved"}
            </dd>
          </div>
          <div className={styles.preferenceItem}>
            <dt>Locations</dt>
            <dd>
              {preferences.locations.length
                ? preferences.locations.join(", ")
                : "Any location"}
            </dd>
          </div>
          <div className={styles.preferenceItem}>
            <dt>Work mode</dt>
            <dd>
              {formatList(
                preferences.workModes,
                workModeLabels,
                "Not specified",
              )}
            </dd>
          </div>
          <div className={styles.preferenceItem}>
            <dt>Contract types</dt>
            <dd>
              {formatList(
                preferences.contractTypes,
                contractLabels,
                "Not specified",
              )}
            </dd>
          </div>
          <div className={styles.preferenceItem}>
            <dt>Experience level</dt>
            <dd>{experienceLabels[preferences.experienceLevel]}</dd>
          </div>
          <div className={styles.preferenceItem}>
            <dt>Annual salary range</dt>
            <dd>
              {formatSalary(
                preferences.salaryRange.minAnnual,
                preferences.salaryRange.maxAnnual,
                preferences.salaryRange.currency,
              )}
            </dd>
          </div>
          <div className={styles.preferenceItem}>
            <dt>Discovery setting</dt>
            <dd>
              {preferences.discovery.enabled
                ? `Enabled · ${frequencyLabels[preferences.discovery.frequency]}`
                : "Disabled"}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="sources-heading" className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.eyebrow}>Saved sources</p>
            <h2 id="sources-heading">Source categories</h2>
            <p className={styles.sectionDescription}>
              Select categories to include in a mock run. Your selection is also
              saved when you start a run.
            </p>
          </div>
        </div>
        <fieldset className={styles.sourceList} disabled={isBusy}>
          <legend className={styles.visuallyHidden}>
            Categories to include in the mock discovery run
          </legend>
          {sources.map(source => (
            <label
              className={styles.sourceOption}
              htmlFor={`source-${source.id}`}
              key={source.id}
            >
              <input
                checked={selectedSourceIds.includes(source.id)}
                id={`source-${source.id}`}
                onChange={event =>
                  handleSourceChange(source.id, event.currentTarget.checked)
                }
                type="checkbox"
              />
              <span className={styles.sourceCopy}>
                <span className={styles.sourceName}>{source.label}</span>
                <span className={styles.sourceDescription}>
                  {source.description}
                </span>
              </span>
              <span className={styles.sourceStatus}>
                <span className={styles.statusDot} />
                {connectionLabels[source.connection]}
                <span className={styles.availability}>
                  {availabilityLabels[source.availability]}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <SharedButton
          label="Save sources"
          disabled={isBusy}
          onClick={async () => {
            try {
              await api("discovery/sources", "PUT", {
                sources: selectedSourceIds,
                frequency: loadResult.preferences.discovery.frequency,
              });
              setSourceMessage("Sources saved.");
            } catch (e) {
              setSourceMessage(String(e));
            }
          }}
        />
        <p role="status">{sourceMessage}</p>
      </section>

      <section aria-labelledby="simulation-heading" className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.eyebrow}>Simulated search</p>
            <h2 id="simulation-heading">Simulate discovery</h2>
            <p className={styles.sectionDescription}>
              Progress is timed locally to demonstrate the flow; it does not
              indicate a live search.
            </p>
          </div>
        </div>
        <div className={styles.actions}>
          <SharedButton
            disabled={isBusy || Boolean(loadResult.errorMessage)}
            icon="pi pi-search"
            label="Run mock discovery"
            onClick={() => void startSimulation("discovery")}
          />
          <SharedButton
            appearance="secondary"
            disabled={
              isBusy ||
              discoveryState.status !== "completed" ||
              Boolean(loadResult.errorMessage)
            }
            icon="pi pi-refresh"
            label="Simulate synchronization"
            onClick={() => void startSimulation("synchronization")}
          />
          {isBusy && (
            <SharedButton
              appearance="text"
              icon="pi pi-times"
              label="Cancel simulation"
              onClick={cancelSimulation}
            />
          )}
        </div>

        <OperationFeedback state={discoveryState} title="Mock discovery" />
        <OperationFeedback
          state={synchronizationState}
          title="Synchronization simulation"
        />
        {discoveryState.status === "completed" && (
          <FeedbackState
            message="No listings were searched, retrieved, or created. This completion only confirms the local progress demonstration finished."
            status="empty"
            title="No real job results"
          />
        )}
      </section>
    </div>
  );
};

type OperationFeedbackProps = {
  state: JobDiscoveryAsyncState;
  title: string;
};

const OperationFeedback = ({
  state,
  title,
}: OperationFeedbackProps): ReactElement | null => {
  if (state.status === "idle") {
    return null;
  }

  if (state.status === "running") {
    return (
      <div
        aria-busy="true"
        aria-live="polite"
        className={styles.progressPanel}
        role="status"
      >
        <div className={styles.progressHeader}>
          <h3>{title} in progress</h3>
          <span>{state.percent}%</span>
        </div>
        <p>{state.message}</p>
        <div
          aria-label={`${title} progress`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={state.percent}
          className={styles.progressTrack}
          role="progressbar"
        >
          <span
            className={styles.progressFill}
            style={{ width: `${state.percent}%` }}
          />
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <FeedbackState message={state.message} status="error" title={title} />
    );
  }

  if (state.status === "cancelled") {
    return (
      <FeedbackState
        message={state.message}
        status="empty"
        title={`${title} cancelled`}
      />
    );
  }

  return (
    <FeedbackState
      message={state.message}
      status="success"
      title={`${title} complete`}
    />
  );
};

export default JobDiscoveryPanel;
