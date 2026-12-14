import type { TrackedApplicationStatus } from "types/applications/TrackedApplicationStatus.type";

export const applicationStatusOptions = [
  { label: "Planned", value: "planned" },
  { label: "Applied", value: "applied" },
  { label: "Interviewing", value: "interviewing" },
  { label: "Offer", value: "offer" },
  { label: "Rejected", value: "rejected" },
  { label: "Withdrawn", value: "withdrawn" },
] satisfies { label: string; value: TrackedApplicationStatus }[];

export const isTrackedApplicationStatus = (
  value: unknown,
): value is TrackedApplicationStatus =>
  applicationStatusOptions.some(option => option.value === value);

export const getApplicationStatusLabel = (
  status: TrackedApplicationStatus,
): string =>
  applicationStatusOptions.find(option => option.value === status)?.label ??
  status;
