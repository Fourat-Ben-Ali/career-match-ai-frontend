export type JobDiscoveryOperation = "discovery" | "synchronization";

export type JobDiscoverySourceAvailability = "unknown";

export type JobDiscoverySourceConnection = "not-connected";

export type JobDiscoverySource = {
  availability: JobDiscoverySourceAvailability;
  connection: JobDiscoverySourceConnection;
  description: string;
  id: string;
  label: string;
};

export type JobDiscoveryProgress = {
  message: string;
  percent: number;
};

export type JobDiscoveryAsyncState =
  | { status: "idle" }
  | ({ status: "running" } & JobDiscoveryProgress)
  | { message: string; status: "completed" | "cancelled" | "error" };
