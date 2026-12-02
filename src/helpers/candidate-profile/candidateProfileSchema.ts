import * as yup from "yup";
import type {
  CandidateCertificationFields,
  CandidateEducationFields,
  CandidateExperienceFields,
  CandidateLanguageFields,
  CandidateProfileFormFields,
  CandidateProjectFields,
  CandidateSkillFields,
} from "types";

const requiredText = (message: string, maxLength = 200) =>
  yup.string().trim().max(maxLength).required(message);

const optionalText = (maxLength = 200) =>
  yup.string().trim().max(maxLength).defined();

const optionalMonth = () =>
  optionalText(7).test(
    "month-format",
    "Enter a valid month and year.",
    value => !value || /^\d{4}-(0[1-9]|1[0-2])$/.test(value),
  );

const experienceSchema: yup.ObjectSchema<CandidateExperienceFields> =
  yup.object({
    company: requiredText("Enter the employer or organization."),
    description: optionalText(1500),
    endDate: optionalMonth(),
    location: optionalText(160),
    role: requiredText("Enter your role or job title."),
    startDate: optionalMonth(),
  });

const educationSchema: yup.ObjectSchema<CandidateEducationFields> =
  yup.object({
    endDate: optionalMonth(),
    fieldOfStudy: optionalText(160),
    institution: requiredText("Enter the school or institution."),
    qualification: requiredText("Enter your qualification or degree."),
    startDate: optionalMonth(),
  });

const skillSchema: yup.ObjectSchema<CandidateSkillFields> = yup.object({
  level: optionalText(80),
  name: requiredText("Enter a skill."),
});

const languageSchema: yup.ObjectSchema<CandidateLanguageFields> =
  yup.object({
    name: requiredText("Enter a language."),
    proficiency: optionalText(80),
  });

const certificationSchema: yup.ObjectSchema<CandidateCertificationFields> =
  yup.object({
    issueDate: optionalMonth(),
    issuer: optionalText(160),
    name: requiredText("Enter a certification name."),
  });

const projectSchema: yup.ObjectSchema<CandidateProjectFields> = yup.object({
  description: optionalText(1500),
  name: requiredText("Enter a project name."),
  role: optionalText(160),
  url: yup
    .string()
    .trim()
    .max(400)
    .url("Enter a valid project URL.")
    .defined(),
});

export const candidateProfileSchema: yup.ObjectSchema<CandidateProfileFormFields> =
  yup.object({
    certifications: yup.array().of(certificationSchema).defined().default([]),
    education: yup.array().of(educationSchema).defined().default([]),
    email: yup
      .string()
      .trim()
      .max(254, "Email address must be 254 characters or fewer.")
      .email("Enter a valid email address.")
      .required("Enter your email address."),
    experience: yup.array().of(experienceSchema).defined().default([]),
    fullName: requiredText("Enter your full name.", 160),
    headline: optionalText(180),
    languages: yup.array().of(languageSchema).defined().default([]),
    location: optionalText(160),
    phone: optionalText(60),
    projects: yup.array().of(projectSchema).defined().default([]),
    skills: yup.array().of(skillSchema).defined().default([]),
    summary: optionalText(2000),
  });
