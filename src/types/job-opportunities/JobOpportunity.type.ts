import type {
  ContractType,
  ExperienceLevel,
  SalaryCurrency,
  WorkMode,
} from "../job-preferences/JobPreferences.type";

export type JobOpportunity = {
  company: string;
  contractType: ContractType;
  experienceLevel: ExperienceLevel;
  id: string;
  location: string;
  postedAt: string;
  relatedTitles: string[];
  salaryRange: {
    currency: SalaryCurrency;
    maxAnnual: number;
    minAnnual: number;
  };
  summary: string;
  skills: string[];
  title: string;
  workMode: WorkMode;
};
