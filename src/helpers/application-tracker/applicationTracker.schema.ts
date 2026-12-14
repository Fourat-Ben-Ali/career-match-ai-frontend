import * as yup from "yup";
import { applicationStatusOptions } from "./applicationTracker.helpers";
import type {
  ApplicationEntryFormFields,
  ApplicationUpdateFormFields,
} from "types/form";

const trackedApplicationStatusSchema = yup
  .mixed<ApplicationEntryFormFields["status"]>()
  .oneOf(applicationStatusOptions.map(option => option.value))
  .required("Choose an application status.");

export const applicationEntrySchema: yup.ObjectSchema<ApplicationEntryFormFields> =
  yup.object({
    applicationDate: yup
      .string()
      .required("Choose an application or planned date.")
      .test("valid-date", "Choose a valid date.", value => {
        if (!value) {
          return false;
        }
        const date = new Date(`${value}T00:00:00.000Z`);
        return (
          !Number.isNaN(date.getTime()) &&
          date.toISOString().slice(0, 10) === value
        );
      }),
    company: yup
      .string()
      .trim()
      .max(160, "Company names must be 160 characters or fewer.")
      .required("Enter a company name."),
    cvVersion: yup.string().trim().max(160).defined(),
    jobTitle: yup
      .string()
      .trim()
      .max(180, "Job titles must be 180 characters or fewer.")
      .required("Enter a job title."),
    notes: yup.string().trim().max(2000).defined(),
    status: trackedApplicationStatusSchema,
  });

export const applicationUpdateSchema: yup.ObjectSchema<ApplicationUpdateFormFields> =
  yup.object({
    notes: yup.string().trim().max(2000).defined(),
    nextStatus: trackedApplicationStatusSchema,
  });
