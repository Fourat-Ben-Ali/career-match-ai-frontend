import type { TrackedApplicationStatus } from "types/applications/TrackedApplicationStatus.type";

export type ApplicationEntryFormFields = {
  applicationDate: string;
  company: string;
  cvVersion: string;
  jobTitle: string;
  notes: string;
  status: TrackedApplicationStatus;
};
