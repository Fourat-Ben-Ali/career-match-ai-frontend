export type ContractType =
  | "full-time"
  | "part-time"
  | "contract"
  | "temporary"
  | "internship";

export type ExperienceLevel =
  | "any"
  | "entry"
  | "mid"
  | "senior"
  | "lead"
  | "executive";

export type WorkMode = "remote" | "hybrid" | "on-site";

export type SalaryCurrency = "USD" | "CAD" | "GBP" | "EUR" | "AUD";

export type DiscoveryFrequency = "daily" | "weekly" | "never";

export type JobPreferences = {
  contractTypes: ContractType[];
  discovery: {
    enabled: boolean;
    frequency: DiscoveryFrequency;
    includeAdjacentTitles: boolean;
  };
  experienceLevel: ExperienceLevel;
  jobTitles: string[];
  locations: string[];
  relocation: boolean;
  salaryRange: {
    currency: SalaryCurrency;
    maxAnnual: number | null;
    minAnnual: number | null;
  };
  workModes: WorkMode[];
};
