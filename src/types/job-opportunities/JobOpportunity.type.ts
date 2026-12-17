import type {
  ContractType,
  ExperienceLevel,
  SalaryCurrency,
  WorkMode,
} from "../job-preferences/JobPreferences.type";

export type JobOpportunity = {
  source?: string;
  originalLocation?: string;
  titleFit?: number;
  company: string;
  contractType: ContractType;
  description: string;
  experienceLevel: ExperienceLevel;
  id: string;
  location: string;
  postedAt: string;
  qualifications: string[];
  relatedTitles: string[];
  responsibilities: string[];
  salaryRange: null | {
    currency: SalaryCurrency;
    maxAnnual: number;
    minAnnual: number;
  };
  sourceUrl: string | null;
  summary: string;
  skills: string[];
  title: string;
  workMode: WorkMode;
};
