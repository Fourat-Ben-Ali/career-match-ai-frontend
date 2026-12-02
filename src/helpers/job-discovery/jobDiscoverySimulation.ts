import type {
  JobDiscoveryOperation,
  JobDiscoveryProgress,
} from "types/job-discovery/JobDiscovery.type";

const simulationSteps: Record<JobDiscoveryOperation, JobDiscoveryProgress[]> = {
  discovery: [
    { message: "Preparing an in-browser search plan", percent: 20 },
    { message: "Simulating the selected source steps", percent: 60 },
    { message: "Finishing the mock discovery run", percent: 100 },
  ],
  synchronization: [
    { message: "Preparing a local mock summary", percent: 25 },
    { message: "Simulating a synchronization step", percent: 70 },
    { message: "Finishing without transferring data", percent: 100 },
  ],
};

const waitForStep = (signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("The simulation was cancelled.", "AbortError"));
      return;
    }

    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", handleAbort);
      resolve();
    }, 750);

    const handleAbort = (): void => {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", handleAbort);
      reject(new DOMException("The simulation was cancelled.", "AbortError"));
    };

    signal.addEventListener("abort", handleAbort, { once: true });
  });

export const runJobDiscoverySimulation = async (
  operation: JobDiscoveryOperation,
  signal: AbortSignal,
  onProgress: (progress: JobDiscoveryProgress) => void,
): Promise<void> => {
  for (const step of simulationSteps[operation]) {
    if (signal.aborted) {
      throw new DOMException("The simulation was cancelled.", "AbortError");
    }

    onProgress(step);
    await waitForStep(signal);
  }
};
