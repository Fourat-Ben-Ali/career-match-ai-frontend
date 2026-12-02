export type JobOpportunityMatchCriterion = {
  explanation: string;
  id:
    | "contractType"
    | "experienceLevel"
    | "location"
    | "roleTitle"
    | "salaryRange"
    | "workMode";
  label: string;
  matches: boolean;
  weight: number;
};

export type JobOpportunityMatchAnalysis = {
  criteria: JobOpportunityMatchCriterion[];
  score: number | null;
};
