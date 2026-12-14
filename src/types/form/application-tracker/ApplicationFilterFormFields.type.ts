import type { TrackedApplicationStatus } from "types/applications/TrackedApplicationStatus.type";

export type ApplicationFilterFormFields = {
  query: string;
  statusFilter: "all" | "simulated" | TrackedApplicationStatus;
};
