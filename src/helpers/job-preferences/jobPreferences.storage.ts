import { api, cache, records } from "helpers/api";
import * as yup from "yup";
import type { JobPreferences } from "types/job-preferences/JobPreferences.type";
import type { JobPreferencesFormValues } from "types/job-preferences/JobPreferencesFormValues.type";
import { jobPreferencesSchema } from "./jobPreferencesSchema";

export type { JobPreferences };

const storageKey = "job-preferences";

export type JobPreferencesLoadResult = {
  errorMessage: string | null;
  preferences: JobPreferences;
};

export const createDefaultJobPreferences = (): JobPreferences => ({
  contractTypes: [],
  discovery: {
    enabled: true,
    frequency: "weekly",
    includeAdjacentTitles: true,
  },
  experienceLevel: "any",
  jobTitles: [],
  locations: [],
  relocation: false,
  salaryRange: {
    currency: "USD",
    maxAnnual: null,
    minAnnual: null,
  },
  workModes: [],
});

export const loadJobPreferences = (): JobPreferencesLoadResult => {
  try {
    const storedPreferences = records.get(storageKey) ?? null;

    if (storedPreferences === null) {
      return {
        errorMessage: null,
        preferences: createDefaultJobPreferences(),
      };
    }

    const parsedPreferences: unknown = JSON.parse(storedPreferences);
    const preferences = jobPreferencesSchema.validateSync(parsedPreferences, {
      abortEarly: false,
      stripUnknown: true,
    });

    return { errorMessage: null, preferences };
  } catch (error) {
    if (error instanceof DOMException) {
      return {
        errorMessage:
          "The browser could not access saved job preferences. Check your storage settings before saving changes.",
        preferences: createDefaultJobPreferences(),
      };
    }

    if (error instanceof SyntaxError || error instanceof yup.ValidationError) {
      return {
        errorMessage:
          "Saved job preferences are incomplete or unreadable. Review the form and save it to replace that data.",
        preferences: createDefaultJobPreferences(),
      };
    }

    throw error;
  }
};

export const saveJobPreferences = async (
  formValues: JobPreferencesFormValues,
): Promise<string | null> => {
  const preferences: JobPreferences = {
    ...formValues,
    jobTitles: formValues.jobTitles.map(title => title.trim()).filter(Boolean),
    locations: formValues.locations
      .map(location => location.trim())
      .filter(Boolean),
    salaryRange: {
      ...formValues.salaryRange,
      maxAnnual: formValues.salaryRange.maxAnnual ?? null,
      minAnnual: formValues.salaryRange.minAnnual ?? null,
    },
  };

  const validatedPreferences = jobPreferencesSchema.validateSync(preferences, {
    abortEarly: false,
    stripUnknown: true,
  });

  try {
    cache(storageKey, await api("preferences", "PUT", validatedPreferences));
    return null;
  } catch (e) {
    return String(e);
  }
};
