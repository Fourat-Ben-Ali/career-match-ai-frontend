import type { JobPreferences } from "./JobPreferences.type";

export type JobPreferencesFormValues = Omit<JobPreferences, "salaryRange"> & {
  salaryRange: {
    currency: JobPreferences["salaryRange"]["currency"];
    maxAnnual?: number;
    minAnnual?: number;
  };
};
