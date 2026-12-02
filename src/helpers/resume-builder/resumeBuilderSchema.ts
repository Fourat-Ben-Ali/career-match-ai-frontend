import * as yup from "yup";
import type { ResumeBuilderFormFields } from "types/form/resume-builder/ResumeBuilderFormFields.type";

const optionalText = (maxLength: number) =>
  yup.string().trim().max(maxLength).defined();

export const resumeBuilderSchema: yup.ObjectSchema<ResumeBuilderFormFields> =
  yup.object({
    certificationHighlights: optionalText(2000),
    educationHighlights: optionalText(4000),
    email: yup
      .string()
      .trim()
      .max(254)
      .email("Enter a valid email address.")
      .required("Enter your email address."),
    experienceHighlights: optionalText(8000),
    fullName: yup.string().trim().max(160).required("Enter your name."),
    headline: optionalText(180),
    languages: optionalText(2000),
    location: optionalText(160),
    phone: optionalText(60),
    projects: optionalText(4000),
    skills: optionalText(2000),
    summary: optionalText(2000),
    targetOpportunityId: yup.string().required("Choose a target role."),
    templateId: yup.string().required("Choose a resume style."),
  });
