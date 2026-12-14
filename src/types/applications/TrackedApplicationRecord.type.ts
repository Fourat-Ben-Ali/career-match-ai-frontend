import type { ApplicationStatusHistoryEntry } from "./ApplicationStatusHistoryEntry.type";
import type { TrackedApplicationStatus } from "./TrackedApplicationStatus.type";

export type TrackedApplicationRecord = {
  applicationDate: string;
  company: string;
  createdAt: string;
  cvVersion: string;
  history: ApplicationStatusHistoryEntry[];
  id: string;
  jobTitle: string;
  notes: string;
  status: TrackedApplicationStatus;
  updatedAt: string;
};
