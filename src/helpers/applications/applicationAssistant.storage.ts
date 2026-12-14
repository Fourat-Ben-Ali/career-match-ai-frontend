import type { SimulatedApplicationRecord } from "types";

const storageKey = "careermatch-ai.simulated-applications.v1";

export type SimulatedApplicationsLoadResult = {
  applications: SimulatedApplicationRecord[];
  errorMessage: string | null;
};

export type SimulatedApplicationSaveResult = {
  application: SimulatedApplicationRecord | null;
  errorMessage: string | null;
};

const isSimulatedApplicationRecord = (
  value: unknown,
): value is SimulatedApplicationRecord =>
  typeof value === "object" &&
  value !== null &&
  "company" in value &&
  typeof value.company === "string" &&
  "createdAt" in value &&
  typeof value.createdAt === "string" &&
  "id" in value &&
  typeof value.id === "string" &&
  "jobTitle" in value &&
  typeof value.jobTitle === "string" &&
  "opportunityId" in value &&
  typeof value.opportunityId === "string" &&
  "status" in value &&
  value.status === "simulated";

export const loadSimulatedApplications =
  (): SimulatedApplicationsLoadResult => {
    try {
      const savedApplications = window.localStorage.getItem(storageKey);
      if (savedApplications === null) {
        return { applications: [], errorMessage: null };
      }

      const parsedApplications: unknown = JSON.parse(savedApplications);
      if (
        !Array.isArray(parsedApplications) ||
        !parsedApplications.every(isSimulatedApplicationRecord)
      ) {
        return {
          applications: [],
          errorMessage:
            "Saved demo applications are unreadable. Their data was not changed.",
        };
      }

      return {
        applications: parsedApplications,
        errorMessage: null,
      };
    } catch (error) {
      if (error instanceof DOMException) {
        return {
          applications: [],
          errorMessage:
            "The browser could not access saved demo applications. Check your storage settings and try again.",
        };
      }
      if (error instanceof SyntaxError) {
        return {
          applications: [],
          errorMessage:
            "Saved demo applications are unreadable. Their data was not changed.",
        };
      }
      throw error;
    }
  };

export const recordSimulatedApplication = (
  opportunity: { company: string; id: string; title: string },
): SimulatedApplicationSaveResult => {
  const savedApplications = loadSimulatedApplications();
  if (savedApplications.errorMessage) {
    return {
      application: null,
      errorMessage: savedApplications.errorMessage,
    };
  }

  const application: SimulatedApplicationRecord = {
    company: opportunity.company,
    createdAt: new Date().toISOString(),
    id: window.crypto.randomUUID(),
    jobTitle: opportunity.title,
    opportunityId: opportunity.id,
    status: "simulated",
  };

  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify([...savedApplications.applications, application]),
    );
    return { application, errorMessage: null };
  } catch (error) {
    if (error instanceof DOMException) {
      return {
        application: null,
        errorMessage:
          "The demo outcome could not be saved in this browser. Check your storage settings and try again.",
      };
    }
    throw error;
  }
};
