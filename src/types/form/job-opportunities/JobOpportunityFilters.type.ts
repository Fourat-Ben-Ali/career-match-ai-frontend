import type {
  ContractType,
  ExperienceLevel,
  WorkMode,
} from "../../job-preferences/JobPreferences.type";

export type JobOpportunitySort =
  | "company"
  | "match"
  | "newest";

export type JobOpportunityFilters = {
  contractType: ContractType | "all";
  experienceLevel: ExperienceLevel | "all";
  location: string;
  query: string;
  sortBy: JobOpportunitySort;
  workMode: WorkMode | "all";
};
