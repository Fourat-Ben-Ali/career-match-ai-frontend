import type { TrackedApplicationStatus } from "types/applications/TrackedApplicationStatus.type";

export type ApplicationUpdateFormFields = {
  notes: string;
  nextStatus: TrackedApplicationStatus;
};
