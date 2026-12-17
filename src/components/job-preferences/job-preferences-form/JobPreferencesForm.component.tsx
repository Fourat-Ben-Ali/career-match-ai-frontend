import { useOutletContext } from "react-router-dom";
import { MarketSelect } from "components/shared/MarketSelect";
import { useEffect, useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import type { SelectItemOptionsType } from "primereact/selectitem";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { FeedbackState } from "components/shared/feedback-state/FeedbackState.component";
import FormCheckBox from "components/shared/Form/inputs/form-checkbox/FormCheckbox.component";
import FormDropdown from "components/shared/Form/inputs/form-dropdown/FormDropdown.component";
import FormInputText from "components/shared/Form/inputs/form-input-text/FormInputText.component";
import FormMultiSelectCheckbox from "components/shared/Form/inputs/form-multi-select-checkbox/FormMultiSelectCheckbox.component";
import FormRadioButtons from "components/shared/Form/inputs/form-radio-buttons/FormRadioButtons.component";
import SharedButton from "components/shared/button/SharedButton.component";
import { jobPreferencesFormSchema } from "helpers/job-preferences/jobPreferencesSchema";
import {
  createDefaultJobPreferences,
  loadJobPreferences,
  saveJobPreferences,
  type JobPreferencesLoadResult,
} from "helpers/job-preferences/jobPreferences.storage";
import type { JobPreferences } from "types/job-preferences/JobPreferences.type";
import type { JobPreferencesFormValues } from "types/job-preferences/JobPreferencesFormValues.type";
import styles from "./JobPreferencesForm.module.css";

const contractOptions: SelectItemOptionsType = [
  { label: "Full-time", value: "full-time" },
  { label: "Part-time", value: "part-time" },
  { label: "Contract", value: "contract" },
  { label: "Temporary", value: "temporary" },
  { label: "Internship", value: "internship" },
];

const workModeOptions: SelectItemOptionsType = [
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
  { label: "On-site", value: "on-site" },
];

const experienceOptions: SelectItemOptionsType = [
  { label: "Any level", value: "any" },
  { label: "Entry level", value: "entry" },
  { label: "Mid-level", value: "mid" },
  { label: "Senior", value: "senior" },
  { label: "Lead / manager", value: "lead" },
  { label: "Executive", value: "executive" },
];

const discoveryOptions: SelectItemOptionsType = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Never", value: "never" },
];

const currencyOptions: SelectItemOptionsType = [
  { label: "USD — US dollar", value: "USD" },
  { label: "CAD — Canadian dollar", value: "CAD" },
  { label: "GBP — British pound", value: "GBP" },
  { label: "EUR — Euro", value: "EUR" },
  { label: "AUD — Australian dollar", value: "AUD" },
];

const toFormValues = (
  preferences: JobPreferences,
): JobPreferencesFormValues => ({
  ...preferences,
  jobTitles: preferences.jobTitles.length ? preferences.jobTitles : [""],
  locations: preferences.locations,
  salaryRange: {
    ...preferences.salaryRange,
    maxAnnual: preferences.salaryRange.maxAnnual ?? undefined,
    minAnnual: preferences.salaryRange.minAnnual ?? undefined,
  },
});

export const JobPreferencesForm = (): ReactElement => {
  const { preferences: saved } = useOutletContext<{
    preferences: JobPreferences;
  }>();
  const [loadResult, setLoadResult] = useState<JobPreferencesLoadResult | null>(
    null,
  );
  const [storageError, setStorageError] = useState<string | null>(null);
  const [wasSaved, setWasSaved] = useState(false);
  const {
    control,
    formState: { errors, isSubmitting, isSubmitted },
    handleSubmit,
    reset,
    setValue,
  } = useForm<JobPreferencesFormValues>({
    defaultValues: {
      ...createDefaultJobPreferences(),
      jobTitles: [""],
      locations: [],
      salaryRange: {
        currency: "USD",
        maxAnnual: undefined,
        minAnnual: undefined,
      },
    },
    mode: "onSubmit",
    resolver: yupResolver(jobPreferencesFormSchema),
  });
  const preferences = useWatch({ control });

  useEffect(() => {
    const loadingFrame = window.requestAnimationFrame(() => {
      const result = saved
        ? { preferences: saved, errorMessage: null }
        : loadJobPreferences();
      setLoadResult(result);
      setStorageError(result.errorMessage);
      reset(toFormValues(result.preferences));
    });

    return () => window.cancelAnimationFrame(loadingFrame);
  }, [reset, saved]);

  const handleValidSubmit: SubmitHandler<
    JobPreferencesFormValues
  > = async values => {
    const errorMessage = await saveJobPreferences(values);
    setStorageError(errorMessage);
    setWasSaved(errorMessage === null);
  };

  if (loadResult === null) {
    return (
      <FeedbackState
        message="Reading your saved preferences from your account."
        status="loading"
        title="Loading job preferences"
      />
    );
  }

  const jobTitles = preferences.jobTitles ?? [""];
  const locations = preferences.locations ?? [];

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Personalize your search</p>
        <h1>Job preferences</h1>
        <p className={styles.description}>
          Choose the roles and conditions you want to explore. These settings
          rank jobs in Discovery and Opportunities.
        </p>
      </header>

      <aside aria-label="Privacy information" className={styles.privacyNotice}>
        <i aria-hidden="true" className="pi pi-lock" />
        <p>Your preferences are private to your account.</p>
      </aside>

      {storageError && (
        <FeedbackState
          message={storageError}
          status="error"
          title="Preferences could not be loaded or saved"
        />
      )}
      {wasSaved && (
        <FeedbackState
          message="Your job preferences are saved in your account."
          status="success"
          title="Preferences saved"
        />
      )}
      {isSubmitted && Object.keys(errors).length > 0 && (
        <FeedbackState
          message="Some preferences need your attention. Review the highlighted fields below."
          status="error"
          title="Check your preferences"
        />
      )}

      <form
        className={styles.form}
        noValidate
        onChange={() => setWasSaved(false)}
        onSubmit={handleSubmit(handleValidSubmit)}
      >
        <section aria-labelledby="roles-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="roles-heading">Roles and locations</h2>
            <p>
              Add the job titles and places you want to include in your search.
            </p>
          </div>
          <div className={styles.repeatableGroup}>
            <h3>Job titles *</h3>
            {jobTitles.map((title, index) => (
              <div className={styles.repeatableRow} key={`title-${index}`}>
                <FormInputText<JobPreferencesFormValues>
                  className={styles.inputField}
                  errors={errors}
                  isRequired
                  label={`Job title ${index + 1}`}
                  maxLength={120}
                  name={`jobTitles.${index}`}
                  placeholder="For example, UX designer"
                  setValue={setValue}
                  value={title}
                />
                <SharedButton
                  aria-label={`Remove job title ${index + 1}`}
                  className={styles.removeButton}
                  icon="pi pi-trash"
                  onClick={() =>
                    setValue(
                      "jobTitles",
                      jobTitles.filter((_, itemIndex) => itemIndex !== index),
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                  type="button"
                  appearance="secondary"
                />
              </div>
            ))}
            <SharedButton
              className={styles.addButton}
              icon="pi pi-plus"
              label="Add another job title"
              onClick={() =>
                setValue("jobTitles", [...jobTitles, ""], {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              type="button"
              appearance="secondary"
            />
          </div>

          <div className={styles.repeatableGroup}>
            <h3>Preferred locations</h3>
            <MarketSelect
              value={preferences.market ?? "all"}
              onChange={value =>
                setValue("market", value, { shouldDirty: true })
              }
            />
            <p className={styles.fieldHint}>
              The search area limits results. City preferences below influence
              ranking.
            </p>
            <p className={styles.fieldHint}>
              Leave this list empty if you are open to any location. Remote
              preferences can be selected below.
            </p>
            {locations.map((location, index) => (
              <div className={styles.repeatableRow} key={`location-${index}`}>
                <FormInputText<JobPreferencesFormValues>
                  className={styles.inputField}
                  errors={errors}
                  label={`Location ${index + 1}`}
                  maxLength={160}
                  name={`locations.${index}`}
                  placeholder="For example, Toronto or Canada"
                  setValue={setValue}
                  value={location}
                />
                <SharedButton
                  aria-label={`Remove location ${index + 1}`}
                  className={styles.removeButton}
                  icon="pi pi-trash"
                  onClick={() =>
                    setValue(
                      "locations",
                      locations.filter((_, itemIndex) => itemIndex !== index),
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                  type="button"
                  appearance="secondary"
                />
              </div>
            ))}
            <SharedButton
              className={styles.addButton}
              icon="pi pi-plus"
              label="Add another location"
              onClick={() =>
                setValue("locations", [...locations, ""], {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              type="button"
              appearance="secondary"
            />
          </div>
        </section>

        <section aria-labelledby="work-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="work-heading">Work details</h2>
            <p>Set the kinds of opportunities and arrangements you prefer.</p>
          </div>
          <FormMultiSelectCheckbox<JobPreferencesFormValues>
            className={styles.inputField}
            errors={errors}
            isRequired
            label="Contract types"
            name="contractTypes"
            options={contractOptions}
            setValue={setValue}
            value={preferences.contractTypes}
          />
          <FormDropdown<JobPreferencesFormValues>
            className={styles.inputField}
            errors={errors}
            isRequired
            label="Experience level"
            name="experienceLevel"
            options={experienceOptions}
            placeholder="Select experience level"
            setValue={setValue}
            value={preferences.experienceLevel}
          />
          <FormMultiSelectCheckbox<JobPreferencesFormValues>
            className={styles.inputField}
            errors={errors}
            isRequired
            label="Work mode"
            name="workModes"
            options={workModeOptions}
            setValue={setValue}
            value={preferences.workModes}
          />
          <FormCheckBox<JobPreferencesFormValues>
            checked={preferences.relocation}
            className={styles.checkboxField}
            errors={errors}
            label="I am open to relocating"
            name="relocation"
            setValue={setValue}
          />
        </section>

        <section aria-labelledby="salary-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="salary-heading">Salary range</h2>
            <p>
              Optional annual gross salary range. Leave either amount blank if
              open.
            </p>
          </div>
          <div className={styles.salaryGrid}>
            <FormDropdown<JobPreferencesFormValues>
              className={styles.inputField}
              errors={errors}
              isRequired
              label="Currency"
              name="salaryRange.currency"
              options={currencyOptions}
              setValue={setValue}
              value={preferences.salaryRange?.currency}
            />
            <FormInputText<JobPreferencesFormValues>
              className={styles.inputField}
              errors={errors}
              label="Minimum per year"
              min={0}
              name="salaryRange.minAnnual"
              placeholder="No minimum"
              setValue={setValue}
              step={1000}
              type="number"
              value={preferences.salaryRange?.minAnnual}
            />
            <FormInputText<JobPreferencesFormValues>
              className={styles.inputField}
              errors={errors}
              label="Maximum per year"
              min={0}
              name="salaryRange.maxAnnual"
              placeholder="No maximum"
              setValue={setValue}
              step={1000}
              type="number"
              value={preferences.salaryRange?.maxAnnual}
            />
          </div>
        </section>

        <section aria-labelledby="discovery-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="discovery-heading">Discovery settings</h2>
            <p>Choose how CareerMatch finds roles for you.</p>
          </div>
          <FormCheckBox<JobPreferencesFormValues>
            checked={preferences.discovery?.enabled}
            className={styles.checkboxField}
            errors={errors}
            label="Enable job discovery"
            name="discovery.enabled"
            setValue={setValue}
          />
          <FormRadioButtons<JobPreferencesFormValues>
            disabled={!preferences.discovery?.enabled}
            errors={errors}
            label="Preferred discovery frequency"
            name="discovery.frequency"
            options={discoveryOptions}
            setValue={setValue}
            value={preferences.discovery?.frequency}
          />
          <FormCheckBox<JobPreferencesFormValues>
            checked={preferences.discovery?.includeAdjacentTitles}
            className={styles.checkboxField}
            errors={errors}
            label="Include roles with related job titles"
            name="discovery.includeAdjacentTitles"
            setValue={setValue}
          />
          <p className={styles.fieldHint}>
            Choose Never to disable scheduled searches. Set the active source,
            time zone and refresh schedule in Discovery.
          </p>
        </section>

        <div className={styles.formActions}>
          <SharedButton
            disabled={isSubmitting}
            icon={isSubmitting ? "pi pi-spin pi-spinner" : "pi pi-save"}
            label={isSubmitting ? "Saving preferences…" : "Save preferences"}
            type="submit"
          />
        </div>
      </form>
    </div>
  );
};

export default JobPreferencesForm;
