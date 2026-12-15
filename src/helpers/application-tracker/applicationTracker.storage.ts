import { api, cache, records } from "helpers/api";
import type {
  ApplicationEntryFormFields,
  ApplicationUpdateFormFields,
} from "types/form";
import type {
  ApplicationStatusHistoryEntry,
  TrackedApplicationRecord,
} from "types";
import { isTrackedApplicationStatus } from "./applicationTracker.helpers";

const storageKey = "application-tracker";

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

const isDateOnly = (value: string): boolean => {
  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
};

export const loadTrackedApplications = (): TrackedApplicationsLoadResult => {
  try {
    const savedApplications = records.get(storageKey) ?? null;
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

async function write(
  values: ApplicationEntryFormFields | ApplicationUpdateFormFields,
  id?: string,
): Promise<TrackedApplicationWriteResult> {
  const application = await api<TrackedApplicationRecord>(
    id ? "applications/" + id : "applications",
    id ? "PATCH" : "POST",
    values,
  );
  const applications = [
    application,
    ...loadTrackedApplications().applications.filter(
      a => a.id !== application.id,
    ),
  ];
  cache(storageKey, applications);
  return { application, applications, errorMessage: null };
}
export const createTrackedApplication = (values: ApplicationEntryFormFields) =>
  write(values);
export const updateTrackedApplication = (
  id: string,
  values: ApplicationUpdateFormFields,
) => write(values, id);
