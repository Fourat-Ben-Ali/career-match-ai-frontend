import { api, cache } from "helpers/api";
import { useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import {
  FeedbackState,
  FormDropdown,
  FormInputText,
  FormInputTextarea,
  SharedButton,
} from "components/shared";
import {
  applicationEntrySchema,
  applicationStatusOptions,
  applicationUpdateSchema,
  createTrackedApplication,
  getApplicationStatusLabel,
  loadSimulatedApplications,
  loadTrackedApplications,
  updateTrackedApplication,
} from "helpers";
import type {
  ApplicationEntryFormFields,
  ApplicationFilterFormFields,
  ApplicationUpdateFormFields,
} from "types/form";
import type {
  SimulatedApplicationRecord,
  TrackedApplicationRecord,
  TrackedApplicationStatus,
} from "types";
import styles from "./ApplicationTracker.component.module.css";

type TrackerSource = {
  generalError: string | null;
  simulatedApplications: SimulatedApplicationRecord[];
  simulatedError: string | null;
  trackedApplications: TrackedApplicationRecord[];
  trackedError: string | null;
};

type TrackerItem =
  | {
      createdAt: string;
      kind: "simulated";
      record: SimulatedApplicationRecord;
    }
  | {
      createdAt: string;
      kind: "tracked";
      record: TrackedApplicationRecord;
    };

type TrackerStatus = TrackedApplicationStatus | "simulated";

const statusClassNames: Record<TrackerStatus, string> = {
  applied: styles.statusApplied,
  interviewing: styles.statusInterviewing,
  offer: styles.statusOffer,
  planned: styles.statusPlanned,
  rejected: styles.statusRejected,
  simulated: styles.statusSimulated,
  withdrawn: styles.statusWithdrawn,
};

const statusFilterOptions = [
  { label: "All statuses", value: "all" },
  { label: "Simulated", value: "simulated" },
  ...applicationStatusOptions,
];

const getTodayDateString = (): string => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
};

const createInitialEntryValues = (): ApplicationEntryFormFields => ({
  applicationDate: getTodayDateString(),
  company: "",
  cvVersion: "",
  jobTitle: "",
  notes: "",
  status: "planned",
});

const loadTrackerSource = (): TrackerSource => {
  try {
    const trackedResult = loadTrackedApplications();
    const simulatedResult = loadSimulatedApplications();
    return {
      generalError: null,
      simulatedApplications: simulatedResult.applications,
      simulatedError: simulatedResult.errorMessage,
      trackedApplications: trackedResult.applications,
      trackedError: trackedResult.errorMessage,
    };
  } catch (error) {
    return {
      generalError:
        error instanceof Error
          ? `Application records could not be loaded: ${error.message}`
          : "Application records could not be loaded because of an unexpected error.",
      simulatedApplications: [],
      simulatedError: null,
      trackedApplications: [],
      trackedError: null,
    };
  }
};

const formatDate = (date: string): string => {
  const parsedDate = new Date(date.includes("T") ? date : `${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

const formatHistoryDate = (date: string): string =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

export const ApplicationTracker = (): ReactElement => {
  const [source, setSource] = useState(loadTrackerSource);
  const [isEntryFormOpen, setIsEntryFormOpen] = useState(false);
  const [editingApplicationId, setEditingApplicationId] = useState<
    string | null
  >(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const {
    formState: { errors: filterErrors },
    control: filterControl,
    setValue: setFilterValue,
  } = useForm<ApplicationFilterFormFields>({
    defaultValues: { query: "", statusFilter: "all" },
  });
  const filterQuery = useWatch({ control: filterControl, name: "query" });
  const filterStatus = useWatch({
    control: filterControl,
    name: "statusFilter",
  });

  const {
    formState: { errors: entryErrors },
    handleSubmit: handleEntrySubmit,
    reset: resetEntryForm,
    setValue: setEntryValue,
    control: entryControl,
  } = useForm<ApplicationEntryFormFields>({
    defaultValues: createInitialEntryValues(),
    mode: "onChange",
    resolver: yupResolver(applicationEntrySchema),
  });
  const entryValues = {
    applicationDate: useWatch({
      control: entryControl,
      name: "applicationDate",
    }),
    company: useWatch({ control: entryControl, name: "company" }),
    cvVersion: useWatch({ control: entryControl, name: "cvVersion" }),
    jobTitle: useWatch({ control: entryControl, name: "jobTitle" }),
    notes: useWatch({ control: entryControl, name: "notes" }),
    status: useWatch({ control: entryControl, name: "status" }),
  };

  const {
    formState: { errors: updateErrors },
    handleSubmit: handleUpdateSubmit,
    reset: resetUpdateForm,
    setValue: setUpdateValue,
    control: updateControl,
  } = useForm<ApplicationUpdateFormFields>({
    defaultValues: { nextStatus: "applied", notes: "" },
    mode: "onChange",
    resolver: yupResolver(applicationUpdateSchema),
  });
  const updateValues = {
    notes: useWatch({ control: updateControl, name: "notes" }),
    nextStatus: useWatch({ control: updateControl, name: "nextStatus" }),
  };

  const trackerItems: TrackerItem[] = [
    ...source.trackedApplications.map(record => ({
      createdAt: record.createdAt,
      kind: "tracked" as const,
      record,
    })),
    ...source.simulatedApplications.map(record => ({
      createdAt: record.createdAt,
      kind: "simulated" as const,
      record,
    })),
  ];
  const normalizedQuery = (filterQuery ?? "").trim().toLowerCase();
  const filteredItems = trackerItems
    .filter(item => {
      const itemStatus: TrackerStatus =
        item.kind === "simulated" ? "simulated" : item.record.status;
      if (filterStatus !== "all" && filterStatus !== itemStatus) {
        return false;
      }

      const searchableText =
        item.kind === "simulated"
          ? `${item.record.company} ${item.record.jobTitle}`
          : `${item.record.company} ${item.record.jobTitle} ${item.record.notes} ${item.record.cvVersion}`;
      return searchableText.toLowerCase().includes(normalizedQuery);
    })
    .sort(
      (first, second) =>
        Date.parse(second.createdAt) - Date.parse(first.createdAt),
    );
  const isEmptyStateUnavailable =
    trackerItems.length === 0 &&
    Boolean(source.trackedError || source.simulatedError);

  const handleCreateApplication: SubmitHandler<
    ApplicationEntryFormFields
  > = async values => {
    try {
      const result = await createTrackedApplication(values);
      if (result.errorMessage || !result.application) {
        setActionError(
          result.errorMessage ??
            "The application could not be saved. No record was added.",
        );
        return;
      }

      setSource(previous => ({
        ...previous,
        trackedApplications: result.applications,
      }));
      setActionError(null);
      setActionMessage(
        `${result.application.jobTitle} at ${result.application.company} was added to your tracker.`,
      );
      setIsEntryFormOpen(false);
      resetEntryForm(createInitialEntryValues());
    } catch (error) {
      setActionError(
        error instanceof Error
          ? `The application could not be saved: ${error.message}`
          : "The application could not be saved because of an unexpected error.",
      );
    }
  };

  const openUpdateForm = (application: TrackedApplicationRecord): void => {
    setIsEntryFormOpen(false);
    setEditingApplicationId(application.id);
    resetUpdateForm({
      notes: application.notes,
      nextStatus: application.status,
    });
    setActionError(null);
    setActionMessage(null);
  };

  const handleSaveUpdate: SubmitHandler<
    ApplicationUpdateFormFields
  > = async values => {
    if (!editingApplicationId) {
      setActionError("Choose an application before saving changes.");
      return;
    }

    try {
      const result = await updateTrackedApplication(
        editingApplicationId,
        values,
      );
      if (result.errorMessage || !result.application) {
        setActionError(
          result.errorMessage ??
            "The application could not be updated. No changes were saved.",
        );
        return;
      }

      setSource(previous => ({
        ...previous,
        trackedApplications: result.applications,
      }));
      setEditingApplicationId(null);
      setActionError(null);
      setActionMessage(
        `Updates for ${result.application.jobTitle} at ${result.application.company} were saved.`,
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? `The application could not be updated: ${error.message}`
          : "The application could not be updated because of an unexpected error.",
      );
    }
  };

  const handleCancelEntry = (): void => {
    setIsEntryFormOpen(false);
    resetEntryForm(createInitialEntryValues());
    setActionError(null);
  };

  if (source.generalError) {
    return (
      <FeedbackState
        message={source.generalError}
        status="error"
        title="Application tracker unavailable"
      />
    );
  }

  return (
    <section aria-labelledby="tracker-heading" className={styles.tracker}>
      <div className={styles.toolbar}>
        <div>
          <h2 id="tracker-heading">Your applications</h2>
          <p>
            Tracker records are saved only in your account. CareerMatch does not
            submit applications or contact employers.
          </p>
        </div>
        <SharedButton
          disabled={Boolean(source.trackedError)}
          icon={isEntryFormOpen ? "pi pi-times" : "pi pi-plus"}
          label={isEntryFormOpen ? "Close form" : "Add application"}
          onClick={() => {
            const nextOpenState = !isEntryFormOpen;
            setIsEntryFormOpen(nextOpenState);
            if (nextOpenState) {
              setEditingApplicationId(null);
            }
            setActionError(null);
            setActionMessage(null);
          }}
        />
      </div>

      {source.trackedError && (
        <FeedbackState
          message={source.trackedError}
          status="error"
          title="Saved tracker records unavailable"
        />
      )}
      {source.simulatedError && (
        <FeedbackState
          message={source.simulatedError}
          status="error"
          title="Simulated outcomes unavailable"
        />
      )}

      {actionError && (
        <p className={styles.errorMessage} role="alert">
          {actionError}
        </p>
      )}
      {actionMessage && (
        <p aria-live="polite" className={styles.successMessage} role="status">
          {actionMessage}
        </p>
      )}

      {isEntryFormOpen && (
        <form
          aria-labelledby="add-application-heading"
          className={styles.form}
          noValidate
          onSubmit={handleEntrySubmit(handleCreateApplication)}
        >
          <div className={styles.formHeading}>
            <div>
              <p className={styles.eyebrow}>New tracker entry</p>
              <h3 id="add-application-heading">Add an application</h3>
            </div>
          </div>
          <div className={styles.formGrid}>
            <FormInputText<ApplicationEntryFormFields>
              autoComplete="organization"
              errors={entryErrors}
              isRequired
              label="Company"
              maxLength={160}
              name="company"
              setValue={setEntryValue}
              value={entryValues.company}
            />
            <FormInputText<ApplicationEntryFormFields>
              errors={entryErrors}
              isRequired
              label="Job title"
              maxLength={180}
              name="jobTitle"
              setValue={setEntryValue}
              value={entryValues.jobTitle}
            />
            <FormInputText<ApplicationEntryFormFields>
              errors={entryErrors}
              isRequired
              label="Application or planned date"
              name="applicationDate"
              setValue={setEntryValue}
              type="date"
              value={entryValues.applicationDate}
            />
            <FormDropdown<ApplicationEntryFormFields>
              errors={entryErrors}
              isRequired
              label="Status"
              name="status"
              optionLabel="label"
              optionValue="value"
              options={applicationStatusOptions}
              setValue={setEntryValue}
              value={entryValues.status}
            />
            <FormInputText<ApplicationEntryFormFields>
              errors={entryErrors}
              label="CV version label (optional)"
              maxLength={160}
              name="cvVersion"
              placeholder="For example, Frontend resume · Dec 2026"
              setValue={setEntryValue}
              value={entryValues.cvVersion}
            />
          </div>
          <FormInputTextarea<ApplicationEntryFormFields>
            errors={entryErrors}
            label="Notes (optional)"
            maxLength={2000}
            name="notes"
            rows={3}
            setValue={setEntryValue}
            value={entryValues.notes}
          />
          <div className={styles.formActions}>
            <SharedButton
              appearance="secondary"
              label="Cancel"
              onClick={handleCancelEntry}
            />
            <SharedButton
              disabled={Boolean(source.trackedError)}
              label="Save application"
              type="submit"
            />
          </div>
        </form>
      )}

      <div className={styles.filters}>
        <FormInputText<ApplicationFilterFormFields>
          aria-label="Search applications"
          errors={filterErrors}
          label="Search"
          name="query"
          placeholder="Search company, role, notes, or CV label"
          setValue={setFilterValue}
          value={filterQuery}
        />
        <FormDropdown<ApplicationFilterFormFields>
          errors={filterErrors}
          label="Filter by status"
          name="statusFilter"
          optionLabel="label"
          optionValue="value"
          options={statusFilterOptions}
          setValue={setFilterValue}
          value={filterStatus}
        />
      </div>

      {filteredItems.length === 0 ? (
        isEmptyStateUnavailable ? null : (
          <FeedbackState
            action={
              trackerItems.length === 0 &&
              !isEntryFormOpen &&
              !source.trackedError ? (
                <SharedButton
                  icon="pi pi-plus"
                  label="Add your first application"
                  onClick={() => setIsEntryFormOpen(true)}
                />
              ) : undefined
            }
            message={
              trackerItems.length === 0
                ? "Applications you track and simulated demo outcomes will appear here."
                : "Try another search or status filter."
            }
            status="empty"
            title={
              trackerItems.length === 0
                ? "No applications yet"
                : "No matching applications"
            }
          />
        )
      ) : (
        <div
          aria-label="Application records"
          className={styles.applicationList}
        >
          {filteredItems.map(item => {
            const isSimulated = item.kind === "simulated";
            const status: TrackerStatus = isSimulated
              ? "simulated"
              : item.record.status;
            const history = isSimulated ? [] : item.record.history;

            return (
              <article className={styles.applicationCard} key={item.record.id}>
                <div className={styles.cardHeader}>
                  <div className={styles.cardTitle}>
                    <h3>{item.record.jobTitle}</h3>
                    <p>{item.record.company}</p>
                  </div>
                  <span
                    className={`${styles.statusBadge} ${statusClassNames[status]}`}
                  >
                    {isSimulated
                      ? "Simulated"
                      : getApplicationStatusLabel(item.record.status)}
                  </span>
                </div>

                <dl className={styles.recordDetails}>
                  <div>
                    <dt>{isSimulated ? "Recorded" : "Application date"}</dt>
                    <dd>
                      {formatDate(
                        isSimulated
                          ? item.record.createdAt
                          : item.record.applicationDate,
                      )}
                    </dd>
                  </div>
                  {!isSimulated && (
                    <div>
                      <dt>CV version</dt>
                      <dd>{item.record.cvVersion || "Not specified"}</dd>
                    </div>
                  )}
                  {!isSimulated && (
                    <div className={styles.noteDetail}>
                      <dt>Notes</dt>
                      <dd>{item.record.notes || "No notes added."}</dd>
                    </div>
                  )}
                </dl>

                {isSimulated ? (
                  <p className={styles.simulatedNotice}>
                    This demo outcome is not a real application and cannot be
                    updated.
                  </p>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !confirm(
                            "Delete this tracked application and its history?",
                          )
                        )
                          return;
                        try {
                          await api("applications/" + item.record.id, "DELETE");
                          const trackedApplications =
                            source.trackedApplications.filter(
                              a => a.id !== item.record.id,
                            );
                          cache("application-tracker", trackedApplications);
                          setSource({ ...source, trackedApplications });
                        } catch (e) {
                          setActionError(String(e));
                        }
                      }}
                    >
                      Delete application
                    </button>
                    <details className={styles.history}>
                      <summary>Status history ({history.length})</summary>
                      <ol>
                        {history.map((entry, index) => (
                          <li key={`${entry.changedAt}-${index}`}>
                            <span>{formatHistoryDate(entry.changedAt)}</span>
                            <strong>
                              {entry.fromStatus
                                ? `${getApplicationStatusLabel(entry.fromStatus)} → `
                                : "Created as "}
                              {getApplicationStatusLabel(entry.toStatus)}
                            </strong>
                          </li>
                        ))}
                      </ol>
                    </details>
                    {editingApplicationId === item.record.id ? (
                      <form
                        aria-label={`Update ${item.record.jobTitle} at ${item.record.company}`}
                        className={styles.updateForm}
                        noValidate
                        onSubmit={handleUpdateSubmit(handleSaveUpdate)}
                      >
                        <FormDropdown<ApplicationUpdateFormFields>
                          errors={updateErrors}
                          isRequired
                          label="Status"
                          name="nextStatus"
                          optionLabel="label"
                          optionValue="value"
                          options={applicationStatusOptions}
                          setValue={setUpdateValue}
                          value={updateValues.nextStatus}
                        />
                        <FormInputTextarea<ApplicationUpdateFormFields>
                          errors={updateErrors}
                          label="Notes"
                          maxLength={2000}
                          name="notes"
                          rows={3}
                          setValue={setUpdateValue}
                          value={updateValues.notes}
                        />
                        <div className={styles.formActions}>
                          <SharedButton
                            appearance="secondary"
                            label="Cancel"
                            onClick={() => setEditingApplicationId(null)}
                          />
                          <SharedButton label="Save updates" type="submit" />
                        </div>
                      </form>
                    ) : (
                      <SharedButton
                        appearance="secondary"
                        icon="pi pi-pencil"
                        label="Update status or notes"
                        onClick={() => openUpdateForm(item.record)}
                      />
                    )}
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
