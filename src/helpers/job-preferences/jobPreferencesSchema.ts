import * as yup from "yup";
import type {
  ContractType,
  DiscoveryFrequency,
  ExperienceLevel,
  JobPreferences,
  SalaryCurrency,
  WorkMode,
} from "types/job-preferences/JobPreferences.type";
import type { JobPreferencesFormValues } from "types/job-preferences/JobPreferencesFormValues.type";

const contractTypes: ContractType[] = [
  "full-time",
  "part-time",
  "contract",
  "temporary",
  "internship",
];
const experienceLevels: ExperienceLevel[] = [
  "any",
  "entry",
  "mid",
  "senior",
  "lead",
  "executive",
];
const workModes: WorkMode[] = ["remote", "hybrid", "on-site"];
const salaryCurrencies: SalaryCurrency[] = ["USD", "CAD", "GBP", "EUR", "AUD"];
const discoveryFrequencies: DiscoveryFrequency[] = ["daily", "weekly", "never"];

const salaryAmount = () =>
  yup
    .number()
    .transform((value, originalValue) =>
      originalValue === "" || originalValue === undefined ? undefined : value,
    )
    .min(0, "Salary must be zero or more.")
    .optional();

export const jobPreferencesFormSchema: yup.ObjectSchema<JobPreferencesFormValues> =
  yup.object({
    market: yup
      .string()
      .oneOf(["all", "tn", "tn-remote", "regional"])
      .optional(),
    contractTypes: yup
      .array()
      .of(yup.mixed<ContractType>().oneOf(contractTypes).required())
      .min(1, "Choose at least one contract type.")
      .required(),
    discovery: yup
      .object({
        enabled: yup.boolean().required(),
        frequency: yup
          .mixed<DiscoveryFrequency>()
          .oneOf(discoveryFrequencies)
          .required(),
        includeAdjacentTitles: yup.boolean().required(),
      })
      .required(),
    experienceLevel: yup
      .mixed<ExperienceLevel>()
      .oneOf(experienceLevels)
      .required("Choose an experience level."),
    jobTitles: yup
      .array()
      .of(
        yup
          .string()
          .trim()
          .max(120, "Job titles must be 120 characters or fewer.")
          .required("Enter a job title."),
      )
      .min(1, "Add at least one job title.")
      .required(),
    locations: yup
      .array()
      .of(
        yup
          .string()
          .trim()
          .max(160, "Locations must be 160 characters or fewer.")
          .required("Enter a location or remove the empty row."),
      )
      .required(),
    relocation: yup.boolean().required(),
    salaryRange: yup
      .object({
        currency: yup
          .mixed<SalaryCurrency>()
          .oneOf(salaryCurrencies)
          .required(),
        maxAnnual: salaryAmount(),
        minAnnual: salaryAmount(),
      })
      .required()
      .test("salary-range-order", function (range) {
        if (
          range?.minAnnual !== undefined &&
          range.maxAnnual !== undefined &&
          range.maxAnnual < range.minAnnual
        ) {
          return this.createError({
            message: "Maximum salary must be equal to or above the minimum.",
            path: "salaryRange.maxAnnual",
          });
        }

        return true;
      }),
    workModes: yup
      .array()
      .of(yup.mixed<WorkMode>().oneOf(workModes).required())
      .min(1, "Choose at least one work mode.")
      .required(),
  });

export const jobPreferencesSchema: yup.ObjectSchema<JobPreferences> =
  yup.object({
    market: yup
      .string()
      .oneOf(["all", "tn", "tn-remote", "regional"])
      .optional(),
    contractTypes: yup
      .array()
      .of(yup.mixed<ContractType>().oneOf(contractTypes).required())
      .required(),
    discovery: yup
      .object({
        enabled: yup.boolean().required(),
        frequency: yup
          .mixed<DiscoveryFrequency>()
          .oneOf(discoveryFrequencies)
          .required(),
        includeAdjacentTitles: yup.boolean().required(),
      })
      .required(),
    experienceLevel: yup
      .mixed<ExperienceLevel>()
      .oneOf(experienceLevels)
      .required(),
    jobTitles: yup
      .array()
      .of(yup.string().trim().max(120).required())
      .required(),
    locations: yup
      .array()
      .of(yup.string().trim().max(160).required())
      .required(),
    relocation: yup.boolean().required(),
    salaryRange: yup
      .object({
        currency: yup
          .mixed<SalaryCurrency>()
          .oneOf(salaryCurrencies)
          .required(),
        maxAnnual: yup.number().nullable().min(0).defined(),
        minAnnual: yup.number().nullable().min(0).defined(),
      })
      .required()
      .test("salary-range-order", function (range) {
        if (
          range?.minAnnual !== null &&
          range?.minAnnual !== undefined &&
          range.maxAnnual !== null &&
          range?.maxAnnual !== undefined &&
          range.maxAnnual < range.minAnnual
        ) {
          return this.createError({
            message: "Maximum salary must be equal to or above the minimum.",
            path: "salaryRange.maxAnnual",
          });
        }

        return true;
      }),
    workModes: yup
      .array()
      .of(yup.mixed<WorkMode>().oneOf(workModes).required())
      .required(),
  });
