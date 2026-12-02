import { useState, type ReactElement } from "react";
import {
  useFieldArray,
  useForm,
  useWatch,
  type SubmitHandler,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  FeedbackState,
  FormInputText,
  FormInputTextarea,
  SharedButton,
} from "components/shared";
import {
  candidateProfileSchema,
  loadCandidateProfile,
  saveCandidateProfile,
} from "helpers";
import type { CandidateProfileFormFields } from "types";
import styles from "./CandidateProfileForm.module.css";

const emptyExperience = {
  company: "",
  description: "",
  endDate: "",
  location: "",
  role: "",
  startDate: "",
};

const emptyEducation = {
  endDate: "",
  fieldOfStudy: "",
  institution: "",
  qualification: "",
  startDate: "",
};

const emptySkill = { level: "", name: "" };
const emptyLanguage = { name: "", proficiency: "" };
const emptyCertification = { issueDate: "", issuer: "", name: "" };
const emptyProject = { description: "", name: "", role: "", url: "" };

export const CandidateProfileForm = (): ReactElement => {
  const [loadResult] = useState(loadCandidateProfile);
  const [storageError, setStorageError] = useState(loadResult.errorMessage);
  const [wasSaved, setWasSaved] = useState(false);
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    setValue,
  } = useForm<CandidateProfileFormFields>({
    defaultValues: loadResult.profile,
    mode: "onSubmit",
    resolver: yupResolver(candidateProfileSchema),
  });
  const profile = useWatch({ control });
  const {
    append: appendExperience,
    fields: experienceFields,
    remove: removeExperience,
  } = useFieldArray({ control, name: "experience" });
  const {
    append: appendEducation,
    fields: educationFields,
    remove: removeEducation,
  } = useFieldArray({ control, name: "education" });
  const {
    append: appendSkill,
    fields: skillFields,
    remove: removeSkill,
  } = useFieldArray({ control, name: "skills" });
  const {
    append: appendLanguage,
    fields: languageFields,
    remove: removeLanguage,
  } = useFieldArray({ control, name: "languages" });
  const {
    append: appendCertification,
    fields: certificationFields,
    remove: removeCertification,
  } = useFieldArray({ control, name: "certifications" });
  const {
    append: appendProject,
    fields: projectFields,
    remove: removeProject,
  } = useFieldArray({ control, name: "projects" });

  const handleValidSubmit: SubmitHandler<CandidateProfileFormFields> = values => {
    const errorMessage = saveCandidateProfile(values);
    setStorageError(errorMessage);
    setWasSaved(errorMessage === null);
  };

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Your information</p>
        <h1>Candidate profile</h1>
        <p className={styles.description}>
          Add the details you want to use across your career search. Your
          profile is saved only in this browser and is not sent to a server.
        </p>
      </header>

      <p className={styles.localNotice}>
        Profile data stays in this browser on this device. Avoid using a shared
        device if you do not want others with browser access to see it.
      </p>

      {storageError && (
        <FeedbackState
          message={storageError}
          status="error"
          title="Profile data could not be saved or loaded"
        />
      )}
      {wasSaved && (
        <FeedbackState
          message="Your candidate profile is saved in this browser. It has not been sent to CareerMatch AI."
          status="success"
          title="Profile saved"
        />
      )}

      <form
        className={styles.form}
        noValidate
        onChange={() => setWasSaved(false)}
        onSubmit={handleSubmit(handleValidSubmit)}
      >
        <section aria-labelledby="personal-details-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="personal-details-heading">Personal details</h2>
            <p>How you would like to be identified in your profile.</p>
          </div>
          <div className={styles.fieldGrid}>
            <FormInputText<CandidateProfileFormFields>
              autoComplete="name"
              errors={errors}
              isRequired
              label="Full name"
              maxLength={160}
              name="fullName"
              setValue={setValue}
              value={profile.fullName}
            />
            <FormInputText<CandidateProfileFormFields>
              autoComplete="email"
              errors={errors}
              isRequired
              label="Email address"
              maxLength={254}
              name="email"
              setValue={setValue}
              type="email"
              value={profile.email}
            />
            <FormInputText<CandidateProfileFormFields>
              autoComplete="tel"
              errors={errors}
              label="Phone number"
              maxLength={60}
              name="phone"
              setValue={setValue}
              type="tel"
              value={profile.phone}
            />
            <FormInputText<CandidateProfileFormFields>
              autoComplete="address-level2"
              errors={errors}
              label="Location"
              maxLength={160}
              name="location"
              setValue={setValue}
              value={profile.location}
            />
            <FormInputText<CandidateProfileFormFields>
              errors={errors}
              label="Professional headline"
              maxLength={180}
              name="headline"
              placeholder="For example, Product designer"
              setValue={setValue}
              value={profile.headline}
            />
            <FormInputTextarea<CandidateProfileFormFields>
              errors={errors}
              label="Profile summary"
              maxLength={2000}
              name="summary"
              rows={5}
              setValue={setValue}
              value={profile.summary}
            />
          </div>
        </section>

        <section aria-labelledby="experience-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="experience-heading">Work experience</h2>
            <p>Add roles that are relevant to the opportunities you want.</p>
          </div>
          <div className={styles.entryList}>
            {experienceFields.map((field, index) => (
              <fieldset className={styles.entry} key={field.id}>
                <legend>Experience {index + 1}</legend>
                <div className={styles.fieldGrid}>
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Job title"
                    maxLength={200}
                    name={`experience.${index}.role` as const}
                    setValue={setValue}
                    value={profile.experience?.[index]?.role ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Company or organization"
                    maxLength={200}
                    name={`experience.${index}.company` as const}
                    setValue={setValue}
                    value={profile.experience?.[index]?.company ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Location"
                    maxLength={160}
                    name={`experience.${index}.location` as const}
                    setValue={setValue}
                    value={profile.experience?.[index]?.location ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Start month"
                    name={`experience.${index}.startDate` as const}
                    setValue={setValue}
                    type="month"
                    value={profile.experience?.[index]?.startDate ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="End month"
                    name={`experience.${index}.endDate` as const}
                    setValue={setValue}
                    type="month"
                    value={profile.experience?.[index]?.endDate ?? ""}
                  />
                  <FormInputTextarea<CandidateProfileFormFields>
                    errors={errors}
                    label="What you worked on"
                    maxLength={1500}
                    name={`experience.${index}.description` as const}
                    rows={4}
                    setValue={setValue}
                    value={profile.experience?.[index]?.description ?? ""}
                  />
                </div>
                <SharedButton
                  appearance="text"
                  aria-label={`Remove experience ${index + 1}`}
                  icon="pi pi-trash"
                  label="Remove experience"
                  onClick={() => removeExperience(index)}
                />
              </fieldset>
            ))}
          </div>
          <SharedButton
            appearance="secondary"
            icon="pi pi-plus"
            label="Add experience"
            onClick={() => appendExperience(emptyExperience)}
          />
        </section>

        <section aria-labelledby="education-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="education-heading">Education</h2>
            <p>Add degrees, training, or other relevant study.</p>
          </div>
          <div className={styles.entryList}>
            {educationFields.map((field, index) => (
              <fieldset className={styles.entry} key={field.id}>
                <legend>Education {index + 1}</legend>
                <div className={styles.fieldGrid}>
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="School or institution"
                    maxLength={200}
                    name={`education.${index}.institution` as const}
                    setValue={setValue}
                    value={profile.education?.[index]?.institution ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Qualification or degree"
                    maxLength={200}
                    name={`education.${index}.qualification` as const}
                    setValue={setValue}
                    value={profile.education?.[index]?.qualification ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Field of study"
                    maxLength={160}
                    name={`education.${index}.fieldOfStudy` as const}
                    setValue={setValue}
                    value={profile.education?.[index]?.fieldOfStudy ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Start month"
                    name={`education.${index}.startDate` as const}
                    setValue={setValue}
                    type="month"
                    value={profile.education?.[index]?.startDate ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="End month"
                    name={`education.${index}.endDate` as const}
                    setValue={setValue}
                    type="month"
                    value={profile.education?.[index]?.endDate ?? ""}
                  />
                </div>
                <SharedButton
                  appearance="text"
                  aria-label={`Remove education ${index + 1}`}
                  icon="pi pi-trash"
                  label="Remove education"
                  onClick={() => removeEducation(index)}
                />
              </fieldset>
            ))}
          </div>
          <SharedButton
            appearance="secondary"
            icon="pi pi-plus"
            label="Add education"
            onClick={() => appendEducation(emptyEducation)}
          />
        </section>

        <section aria-labelledby="skills-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="skills-heading">Skills</h2>
            <p>List your skills and, if useful, your level of experience.</p>
          </div>
          <div className={styles.entryList}>
            {skillFields.map((field, index) => (
              <fieldset className={styles.entry} key={field.id}>
                <legend>Skill {index + 1}</legend>
                <div className={styles.fieldGrid}>
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Skill"
                    maxLength={120}
                    name={`skills.${index}.name` as const}
                    setValue={setValue}
                    value={profile.skills?.[index]?.name ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Level (optional)"
                    maxLength={80}
                    name={`skills.${index}.level` as const}
                    placeholder="For example, Advanced"
                    setValue={setValue}
                    value={profile.skills?.[index]?.level ?? ""}
                  />
                </div>
                <SharedButton
                  appearance="text"
                  aria-label={`Remove skill ${index + 1}`}
                  icon="pi pi-trash"
                  label="Remove skill"
                  onClick={() => removeSkill(index)}
                />
              </fieldset>
            ))}
          </div>
          <SharedButton
            appearance="secondary"
            icon="pi pi-plus"
            label="Add skill"
            onClick={() => appendSkill(emptySkill)}
          />
        </section>

        <section aria-labelledby="languages-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="languages-heading">Languages</h2>
            <p>Add languages and your preferred proficiency description.</p>
          </div>
          <div className={styles.entryList}>
            {languageFields.map((field, index) => (
              <fieldset className={styles.entry} key={field.id}>
                <legend>Language {index + 1}</legend>
                <div className={styles.fieldGrid}>
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Language"
                    maxLength={120}
                    name={`languages.${index}.name` as const}
                    setValue={setValue}
                    value={profile.languages?.[index]?.name ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Proficiency"
                    maxLength={80}
                    name={`languages.${index}.proficiency` as const}
                    placeholder="For example, Fluent"
                    setValue={setValue}
                    value={profile.languages?.[index]?.proficiency ?? ""}
                  />
                </div>
                <SharedButton
                  appearance="text"
                  aria-label={`Remove language ${index + 1}`}
                  icon="pi pi-trash"
                  label="Remove language"
                  onClick={() => removeLanguage(index)}
                />
              </fieldset>
            ))}
          </div>
          <SharedButton
            appearance="secondary"
            icon="pi pi-plus"
            label="Add language"
            onClick={() => appendLanguage(emptyLanguage)}
          />
        </section>

        <section
          aria-labelledby="certifications-heading"
          className={styles.section}
        >
          <div className={styles.sectionHeader}>
            <h2 id="certifications-heading">Certifications</h2>
            <p>Include professional certifications or completed training.</p>
          </div>
          <div className={styles.entryList}>
            {certificationFields.map((field, index) => (
              <fieldset className={styles.entry} key={field.id}>
                <legend>Certification {index + 1}</legend>
                <div className={styles.fieldGrid}>
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Certification"
                    maxLength={200}
                    name={`certifications.${index}.name` as const}
                    setValue={setValue}
                    value={profile.certifications?.[index]?.name ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Issuing organization"
                    maxLength={160}
                    name={`certifications.${index}.issuer` as const}
                    setValue={setValue}
                    value={profile.certifications?.[index]?.issuer ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Issue month"
                    name={`certifications.${index}.issueDate` as const}
                    setValue={setValue}
                    type="month"
                    value={profile.certifications?.[index]?.issueDate ?? ""}
                  />
                </div>
                <SharedButton
                  appearance="text"
                  aria-label={`Remove certification ${index + 1}`}
                  icon="pi pi-trash"
                  label="Remove certification"
                  onClick={() => removeCertification(index)}
                />
              </fieldset>
            ))}
          </div>
          <SharedButton
            appearance="secondary"
            icon="pi pi-plus"
            label="Add certification"
            onClick={() => appendCertification(emptyCertification)}
          />
        </section>

        <section aria-labelledby="projects-heading" className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 id="projects-heading">Projects</h2>
            <p>Show selected personal, academic, or professional projects.</p>
          </div>
          <div className={styles.entryList}>
            {projectFields.map((field, index) => (
              <fieldset className={styles.entry} key={field.id}>
                <legend>Project {index + 1}</legend>
                <div className={styles.fieldGrid}>
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    isRequired
                    label="Project name"
                    maxLength={200}
                    name={`projects.${index}.name` as const}
                    setValue={setValue}
                    value={profile.projects?.[index]?.name ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Your role"
                    maxLength={160}
                    name={`projects.${index}.role` as const}
                    setValue={setValue}
                    value={profile.projects?.[index]?.role ?? ""}
                  />
                  <FormInputText<CandidateProfileFormFields>
                    errors={errors}
                    label="Project URL"
                    maxLength={400}
                    name={`projects.${index}.url` as const}
                    placeholder="https://"
                    setValue={setValue}
                    type="url"
                    value={profile.projects?.[index]?.url ?? ""}
                  />
                  <FormInputTextarea<CandidateProfileFormFields>
                    errors={errors}
                    label="Description"
                    maxLength={1500}
                    name={`projects.${index}.description` as const}
                    rows={4}
                    setValue={setValue}
                    value={profile.projects?.[index]?.description ?? ""}
                  />
                </div>
                <SharedButton
                  appearance="text"
                  aria-label={`Remove project ${index + 1}`}
                  icon="pi pi-trash"
                  label="Remove project"
                  onClick={() => removeProject(index)}
                />
              </fieldset>
            ))}
          </div>
          <SharedButton
            appearance="secondary"
            icon="pi pi-plus"
            label="Add project"
            onClick={() => appendProject(emptyProject)}
          />
        </section>

        <div className={styles.formActions}>
          <SharedButton
            className={styles.saveButton}
            disabled={isSubmitting}
            icon="pi pi-save"
            label="Save profile"
            loading={isSubmitting}
            type="submit"
          />
        </div>
      </form>
    </div>
  );
};
