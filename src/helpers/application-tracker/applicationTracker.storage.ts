import type {
  ApplicationEntryFormFields,
  ApplicationUpdateFormFields,
} from "types/form";
import type {
  ApplicationStatusHistoryEntry,
  TrackedApplicationRecord,
} from "types";
import { isTrackedApplicationStatus } from "./applicationTracker.helpers";

const storageKey = "careermatch-ai.application-tracker.v1";

export type TrackedApplicationsLoadResult = {
  applications: TrackedApplicationRecord[];
  errorMessage: string | null;
};

export type TrackedApplicationWriteResult = {
  application: TrackedApplicationRecord | null;
  applications: TrackedApplicationRecord[];
  errorMessage: string | null;
};

const isStatusHistoryEntry = (
  value: unknown,
): value is ApplicationStatusHistoryEntry => {
  if (typeof value !== "object" || value === null || !("changedAt" in value)) {
    return false;
  }
  if (!("fromStatus" in value) || !("toStatus" in value)) {
    return false;
  }
  return (
    typeof value.changedAt === "string" &&
    !Number.isNaN(Date.parse(value.changedAt)) &&
    (value.fromStatus === null ||
      isTrackedApplicationStatus(value.fromStatus)) &&
    isTrackedApplicationStatus(value.toStatus)
  );
};

const isTrackedApplicationRecord = (
  value: unknown,
): value is TrackedApplicationRecord => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "applicationDate" in value &&
    typeof value.applicationDate === "string" &&
    isDateOnly(value.applicationDate) &&
    "company" in value &&
    typeof value.company === "string" &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    "cvVersion" in value &&
    typeof value.cvVersion === "string" &&
    "history" in value &&
    Array.isArray(value.history) &&
    value.history.every(isStatusHistoryEntry) &&
    "id" in value &&
    typeof value.id === "string" &&
    "jobTitle" in value &&
    typeof value.jobTitle === "string" &&
    "notes" in value &&
    typeof value.notes === "string" &&
    "status" in value &&
    isTrackedApplicationStatus(value.status) &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    !Number.isNaN(Date.parse(value.updatedAt))
  );
};

const storageErrorMessage =
  "The browser could not save application tracker changes. Check your storage settings and try again.";

const isDateOnly = (value: string): boolean => {
  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
};

export const loadTrackedApplications =
  (): TrackedApplicationsLoadResult => {
    try {
      const savedApplications = window.localStorage.getItem(storageKey);
      if (savedApplications === null) {
        return { applications: [], errorMessage: null };
      }

      const parsedApplications: unknown = JSON.parse(savedApplications);
      if (
        !Array.isArray(parsedApplications) ||
        !parsedApplications.every(isTrackedApplicationRecord)
      ) {
        return {
          applications: [],
          errorMessage:
            "Saved application records are unreadable. Their data was not changed.",
        };
      }

      return { applications: parsedApplications, errorMessage: null };
    } catch (error) {
      if (error instanceof DOMException) {
        return {
          applications: [],
          errorMessage:
            "The browser could not access saved application records. Check your storage settings.",
        };
      }
      if (error instanceof SyntaxError) {
        return {
          applications: [],
          errorMessage:
            "Saved application records are unreadable. Their data was not changed.",
        };
      }
      throw error;
    }
  };

export const createTrackedApplication = (
  values: ApplicationEntryFormFields,
): TrackedApplicationWriteResult => {
  const savedApplications = loadTrackedApplications();
  if (savedApplications.errorMessage) {
    return {
      application: null,
      applications: savedApplications.applications,
      errorMessage: savedApplications.errorMessage,
    };
  }

  const now = new Date().toISOString();
  const application: TrackedApplicationRecord = {
    applicationDate: values.applicationDate,
    company: values.company.trim(),
    createdAt: now,
    cvVersion: values.cvVersion.trim(),
    history: [
      {
        changedAt: now,
        fromStatus: null,
        toStatus: values.status,
      },
    ],
    id: window.crypto.randomUUID(),
    jobTitle: values.jobTitle.trim(),
    notes: values.notes.trim(),
    status: values.status,
    updatedAt: now,
  };
  const applications = [...savedApplications.applications, application];

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(applications));
    return { application, applications, errorMessage: null };
  } catch (error) {
    if (error instanceof DOMException) {
      return {
        application: null,
        applications: savedApplications.applications,
        errorMessage: storageErrorMessage,
      };
    }
    throw error;
  }
};

export const updateTrackedApplication = (
  applicationId: string,
  values: ApplicationUpdateFormFields,
): TrackedApplicationWriteResult => {
  const savedApplications = loadTrackedApplications();
  if (savedApplications.errorMessage) {
    return {
      application: null,
      applications: savedApplications.applications,
      errorMessage: savedApplications.errorMessage,
    };
  }

  const existingApplication = savedApplications.applications.find(
    application => application.id === applicationId,
  );
  if (!existingApplication) {
    return {
      application: null,
      applications: savedApplications.applications,
      errorMessage:
        "This application could not be found. Refresh the tracker and try again.",
    };
  }

  const now = new Date().toISOString();
  const statusChanged = existingApplication.status !== values.nextStatus;
  const updatedApplication: TrackedApplicationRecord = {
    ...existingApplication,
    history: statusChanged
      ? [
          ...existingApplication.history,
          {
            changedAt: now,
            fromStatus: existingApplication.status,
            toStatus: values.nextStatus,
          },
        ]
      : existingApplication.history,
    notes: values.notes.trim(),
    status: values.nextStatus,
    updatedAt: now,
  };
  const applications = savedApplications.applications.map(application =>
    application.id === applicationId ? updatedApplication : application,
  );

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(applications));
    return {
      application: updatedApplication,
      applications,
      errorMessage: null,
    };
  } catch (error) {
    if (error instanceof DOMException) {
      return {
        application: null,
        applications: savedApplications.applications,
        errorMessage: storageErrorMessage,
      };
    }
    throw error;
  }
};
