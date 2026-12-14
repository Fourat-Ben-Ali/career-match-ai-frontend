import type { TrackedApplicationStatus } from "./TrackedApplicationStatus.type";

export type ApplicationStatusHistoryEntry = {
  changedAt: string;
  fromStatus: TrackedApplicationStatus | null;
  toStatus: TrackedApplicationStatus;
};
