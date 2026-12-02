export type CandidateExperienceFields = {
  company: string;
  description: string;
  endDate: string;
  location: string;
  role: string;
  startDate: string;
};

export type CandidateEducationFields = {
  endDate: string;
  fieldOfStudy: string;
  institution: string;
  qualification: string;
  startDate: string;
};

export type CandidateSkillFields = {
  level: string;
  name: string;
};

export type CandidateLanguageFields = {
  name: string;
  proficiency: string;
};

export type CandidateCertificationFields = {
  issueDate: string;
  issuer: string;
  name: string;
};

export type CandidateProjectFields = {
  description: string;
  name: string;
  role: string;
  url: string;
};

export type CandidateProfileFormFields = {
  certifications: CandidateCertificationFields[];
  education: CandidateEducationFields[];
  email: string;
  experience: CandidateExperienceFields[];
  fullName: string;
  headline: string;
  languages: CandidateLanguageFields[];
  location: string;
  phone: string;
  projects: CandidateProjectFields[];
  skills: CandidateSkillFields[];
  summary: string;
};
