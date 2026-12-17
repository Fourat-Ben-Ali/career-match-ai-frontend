import { History } from "pages/Flow";
import { api } from "helpers/api";
import { SummaryAssistant } from "./SummaryAssistant";
import { useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import {
  FeedbackState,
  FormDropdown,
  FormInputText,
  FormInputTextarea,
  SharedButton,
} from "components/shared";
import {
  createResumeBuilderDraft,
  createResumeTexSource,
  getResumeBuilderChanges,
  getResumeDownloadName,
  getResumePreviewLines,
  hasResumeSourceContent,
  loadCandidateProfile,
  loadLaTeXTemplateLibrary,
  resumeBuilderSchema,
} from "helpers";
import { builtInLaTeXTemplates } from "helpers/latex-templates/latexTemplateData";
import { useOutletContext } from "react-router-dom";
import type { JobOpportunity } from "types/job-opportunities/JobOpportunity.type";
import type { CandidateProfileFormFields } from "types/form/candidate-profile/CandidateProfileFormFields.type";
import type { ResumeBuilderFormFields } from "types/form/resume-builder/ResumeBuilderFormFields.type";
import type { LaTeXTemplate } from "types/latex-templates/LaTeXTemplate.type";
import styles from "./ResumeBuilder.component.module.css";

type ResumeBuilderSource = {
  profile: CandidateProfileFormFields;
  profileError: string | null;
  templates: LaTeXTemplate[];
  templateError: string | null;
  defaultTemplateId: string;
};

type GeneratedContext = {
  targetOpportunityId: string;
  templateId: string;
};

const loadResumeBuilderSource = (): ResumeBuilderSource => {
  const profileResult = loadCandidateProfile();
  const templateResult = loadLaTeXTemplateLibrary();
  const templates = [
    ...builtInLaTeXTemplates,
    ...templateResult.library.customTemplates,
  ];
  const defaultTemplateId = templates.some(
    template => template.id === templateResult.library.defaultTemplateId,
  )
    ? templateResult.library.defaultTemplateId
    : builtInLaTeXTemplates[0].id;

  return {
    defaultTemplateId,
    profile: profileResult.profile,
    profileError: profileResult.errorMessage,
    templateError: templateResult.errorMessage,
    templates,
  };
};

const getTemplateStyleClass = (templateId: string): string => {
  if (templateId === "builtin-classic") {
    return styles.previewClassic;
  }
  if (templateId === "builtin-technical") {
    return styles.previewTechnical;
  }
  if (templateId === "builtin-modern-minimal") {
    return styles.previewModern;
  }
  return styles.previewPersonal;
};

const getProfileBlocker = (
  profile: CandidateProfileFormFields,
  profileError: string | null,
): string | null => {
  if (profileError) {
    return "Your saved candidate profile could not be loaded. Resolve the profile storage issue before generating a draft.";
  }
  if (!profile.fullName.trim() || !profile.email.trim()) {
    return "Add your name and email address to your candidate profile before generating a resume.";
  }
  if (!hasResumeSourceContent(profile)) {
    return "Add a summary, work history, education, skills, projects, certifications, or languages to your candidate profile first.";
  }
  return null;
};

const EMPTY_FORM_VALUES: ResumeBuilderFormFields = {
  certificationHighlights: "",
  educationHighlights: "",
  email: "",
  experienceHighlights: "",
  fullName: "",
  headline: "",
  languages: "",
  location: "",
  phone: "",
  projects: "",
  skills: "",
  summary: "",
  targetOpportunityId: "",
  templateId: builtInLaTeXTemplates[0].id,
};

export const ResumeBuilder = (): ReactElement => {
  const { targets } = useOutletContext<{
    targets: Pick<JobOpportunity, "id" | "title" | "company" | "skills">[];
  }>();
  const [source] = useState(loadResumeBuilderSource);
  const [generatedContext, setGeneratedContext] =
    useState<GeneratedContext | null>(null);
  const [refresh, bump] = useState(0);
  const [isApproved, setIsApproved] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    control,
    formState: { errors },
    handleSubmit,
    getValues,
    reset,
    setValue,
  } = useForm<ResumeBuilderFormFields>({
    defaultValues: {
      ...EMPTY_FORM_VALUES,
      targetOpportunityId: targets[0]?.id ?? "",
      templateId: source.defaultTemplateId,
    },
    mode: "onChange",
    resolver: yupResolver(resumeBuilderSchema),
  });
  const draft: ResumeBuilderFormFields = {
    certificationHighlights: useWatch({
      control,
      name: "certificationHighlights",
    }),
    educationHighlights: useWatch({ control, name: "educationHighlights" }),
    email: useWatch({ control, name: "email" }),
    experienceHighlights: useWatch({
      control,
      name: "experienceHighlights",
    }),
    fullName: useWatch({ control, name: "fullName" }),
    headline: useWatch({ control, name: "headline" }),
    languages: useWatch({ control, name: "languages" }),
    location: useWatch({ control, name: "location" }),
    phone: useWatch({ control, name: "phone" }),
    projects: useWatch({ control, name: "projects" }),
    skills: useWatch({ control, name: "skills" }),
    summary: useWatch({ control, name: "summary" }),
    targetOpportunityId: useWatch({ control, name: "targetOpportunityId" }),
    templateId: useWatch({ control, name: "templateId" }),
  };
  const profileBlocker = getProfileBlocker(source.profile, source.profileError);
  const selectedOpportunity = targets.find(
    opportunity => opportunity.id === draft.targetOpportunityId,
  );
  const selectedTemplate = source.templates.find(
    template => template.id === draft.templateId,
  );
  const generatedOpportunity = generatedContext
    ? targets.find(
        opportunity => opportunity.id === generatedContext.targetOpportunityId,
      )
    : undefined;
  const generatedTemplate = generatedContext
    ? source.templates.find(
        template => template.id === generatedContext.templateId,
      )
    : undefined;
  const isDraftCurrent = Boolean(
    generatedContext &&
    generatedContext.targetOpportunityId === draft.targetOpportunityId &&
    generatedContext.templateId === draft.templateId,
  );
  const profileChanges = generatedContext
    ? getResumeBuilderChanges(source.profile, draft)
    : [];
  const changeHandler = (): void => {
    setIsApproved(false);
    setActionMessage(null);
    setActionError(null);
  };

  const handleGenerate = (): void => {
    if (profileBlocker) {
      setActionError(profileBlocker);
      return;
    }

    if (!selectedOpportunity || !selectedTemplate) {
      setActionError("Choose an available target role and resume style.");
      return;
    }

    const generatedDraft = createResumeBuilderDraft(
      source.profile,
      selectedOpportunity,
    );
    reset({
      ...generatedDraft,
      targetOpportunityId: selectedOpportunity.id,
      templateId: selectedTemplate.id,
    });
    setGeneratedContext({
      targetOpportunityId: selectedOpportunity.id,
      templateId: selectedTemplate.id,
    });
    setIsApproved(false);
    setActionError(null);
    setActionMessage(
      `A draft for ${selectedOpportunity.title} is ready. Review every detail before approving it.`,
    );
  };

  const saveDraft = async () => {
    try {
      await api("resumes", "POST", { draft: getValues(), approve: false });
      bump(n => n + 1);
      setActionError(null);
      setActionMessage("Private draft saved.");
    } catch (e) {
      setActionError(String(e));
    }
  };
  const handleApprove: SubmitHandler<
    ResumeBuilderFormFields
  > = async values => {
    if (!generatedContext || !isDraftCurrent) {
      setActionError(
        "Your target role or template changed. Generate a fresh draft before approving it.",
      );
      return;
    }

    if (!values.fullName.trim() || !values.email.trim()) {
      setActionError(
        "Add your name and a valid email address before approval.",
      );
      return;
    }

    try {
      await api("resumes", "POST", { draft: values, approve: true });
      bump(n => n + 1);
    } catch (e) {
      setActionError(String(e));
      return;
    }
    setIsApproved(JSON.stringify(values) === JSON.stringify(getValues()));
    setActionError(null);
    setActionMessage(
      "Approved copy saved. Choose it under Saved versions to preview the PDF.",
    );
  };

  const handleDownload = (): void => {
    if (!isApproved || !generatedContext || !isDraftCurrent) {
      setActionError(
        "Approve the current draft before downloading its sample.",
      );
      return;
    }

    try {
      const sourceText = createResumeTexSource(draft);
      const objectUrl = URL.createObjectURL(
        new Blob([sourceText], { type: "application/x-tex;charset=utf-8" }),
      );
      const downloadLink = document.createElement("a");
      downloadLink.href = objectUrl;
      downloadLink.download = getResumeDownloadName(draft.fullName);
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setActionError(null);
      setActionMessage(
        "Your sample .tex source was downloaded. It is not a compiled PDF.",
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? `The sample source could not be downloaded: ${error.message}`
          : "The sample source could not be downloaded because of an unexpected error.",
      );
    }
  };

  const experienceLines = getResumePreviewLines(draft.experienceHighlights);
  const educationLines = getResumePreviewLines(draft.educationHighlights);
  const projectLines = getResumePreviewLines(draft.projects);
  const certificationLines = getResumePreviewLines(
    draft.certificationHighlights,
  );
  const languageLines = getResumePreviewLines(draft.languages);
  const skillItems = draft.skills
    .split(",")
    .map(skill => skill.trim())
    .filter(Boolean);

  return (
    <div className={styles.builder}>
      <aside className={styles.safetyNotice}>
        <i aria-hidden="true" className="pi pi-lock" />
        <p>
          Your initial draft uses your saved profile. Optional local AI can
          suggest a new summary after you review the fields and consent.
        </p>
      </aside>

      {source.profileError && (
        <FeedbackState
          message={source.profileError}
          status="error"
          title="Candidate profile unavailable"
        />
      )}
      {source.templateError && (
        <FeedbackState
          message={source.templateError}
          status="error"
          title="Saved template library unavailable"
        />
      )}

      {profileBlocker ? (
        <section className={styles.profilePrompt}>
          <FeedbackState
            action={
              <Link className={styles.profileLink} to="/app/profile">
                Open candidate profile
              </Link>
            }
            message={profileBlocker}
            status="empty"
            title="Prepare your profile first"
          />
        </section>
      ) : (
        <>
          <section
            aria-labelledby="resume-setup-heading"
            className={styles.setupCard}
            onChange={changeHandler}
          >
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>Step 1</p>
                <h2 id="resume-setup-heading">Choose a target and style</h2>
                <p>
                  Pick one of the roles and a saved LaTeX starter. The HTML
                  preview is not compiled from the source file.
                </p>
              </div>
              <span aria-hidden="true" className={styles.stepIcon}>
                <i className="pi pi-sparkles" />
              </span>
            </div>
            <div className={styles.setupGrid}>
              <FormDropdown<ResumeBuilderFormFields>
                errors={errors}
                label="Target role"
                name="targetOpportunityId"
                optionLabel="label"
                optionValue="value"
                options={targets.map(opportunity => ({
                  label: `${opportunity.title} · ${opportunity.company}`,
                  value: opportunity.id,
                }))}
                setValue={setValue}
                value={draft.targetOpportunityId}
              />
              <FormDropdown<ResumeBuilderFormFields>
                errors={errors}
                label="Resume style"
                name="templateId"
                optionLabel="label"
                optionValue="value"
                options={source.templates.map(template => ({
                  label: template.name,
                  value: template.id,
                }))}
                setValue={setValue}
                value={draft.templateId}
              />
            </div>
            {selectedOpportunity && (
              <div className={styles.roleContext}>
                <div>
                  <strong>{selectedOpportunity.title}</strong>
                  <span>{selectedOpportunity.company}</span>
                </div>
                <p>
                  Skills requested in this listing:{" "}
                  {selectedOpportunity.skills.join(", ")}. Matching skills
                  already in your profile will be shown first.
                </p>
              </div>
            )}
            {selectedTemplate && (
              <p className={styles.templateDisclosure}>
                {selectedTemplate.origin === "uploaded"
                  ? "After approval, PDF export uses your uploaded template with the % CAREERMATCH_BODY placeholder."
                  : "The in-app preview approximates this starter's layout. Its LaTeX is not compiled."}
              </p>
            )}
            <div className={styles.setupFooter}>
              <p>
                Source: your saved candidate profile. The PDF on the CV page is
                not read or extracted.
              </p>
              <SharedButton
                icon="pi pi-sparkles"
                label={generatedContext ? "Regenerate draft" : "Generate draft"}
                onClick={handleGenerate}
              />
            </div>
          </section>

          <History
            refresh={refresh}
            draft={draft}
            restore={v => {
              if (
                !source.templates.some(t => t.id === v.templateId) ||
                !targets.some(j => j.id === v.targetOpportunityId)
              ) {
                setActionError("This role or template is no longer available.");
                return;
              }
              reset(v);
              setGeneratedContext({
                targetOpportunityId: v.targetOpportunityId,
                templateId: v.templateId,
              });
              setIsApproved(false);
              setActionMessage(
                "Restored for review. Approve to create a new version.",
              );
              setActionError(null);
            }}
          />
          {actionError && (
            <p className={styles.errorMessage} role="alert">
              {actionError}
            </p>
          )}
          {actionMessage && (
            <p
              aria-live="polite"
              className={styles.actionMessage}
              role="status"
            >
              {actionMessage}
            </p>
          )}

          {generatedContext && generatedOpportunity && generatedTemplate && (
            <>
              {!isDraftCurrent && (
                <FeedbackState
                  message="Your selected role or style no longer matches this draft. Regenerate before approving or downloading."
                  status="error"
                  title="Draft needs to be regenerated"
                />
              )}

              <div className={styles.reviewGrid}>
                <form
                  aria-labelledby="resume-review-heading"
                  className={styles.reviewCard}
                  noValidate
                  onChange={changeHandler}
                  onSubmit={handleSubmit(handleApprove)}
                >
                  <div className={styles.sectionHeading}>
                    <div>
                      <p className={styles.eyebrow}>Step 2</p>
                      <h2 id="resume-review-heading">Review and edit</h2>
                      <p>
                        Check facts and wording. Editing this draft does not
                        change your saved profile.
                      </p>
                    </div>
                  </div>

                  <section className={styles.formSection}>
                    <h3>Contact and headline</h3>
                    <div className={styles.fieldGrid}>
                      <FormInputText<ResumeBuilderFormFields>
                        autoComplete="name"
                        errors={errors}
                        isRequired
                        label="Full name"
                        maxLength={160}
                        name="fullName"
                        setValue={setValue}
                        value={draft.fullName}
                      />
                      <FormInputText<ResumeBuilderFormFields>
                        autoComplete="email"
                        errors={errors}
                        isRequired
                        label="Email address"
                        maxLength={254}
                        name="email"
                        setValue={setValue}
                        type="email"
                        value={draft.email}
                      />
                      <FormInputText<ResumeBuilderFormFields>
                        autoComplete="tel"
                        errors={errors}
                        label="Phone"
                        maxLength={60}
                        name="phone"
                        setValue={setValue}
                        type="tel"
                        value={draft.phone}
                      />
                      <FormInputText<ResumeBuilderFormFields>
                        autoComplete="address-level2"
                        errors={errors}
                        label="Location"
                        maxLength={160}
                        name="location"
                        setValue={setValue}
                        value={draft.location}
                      />
                      <FormInputText<ResumeBuilderFormFields>
                        errors={errors}
                        label="Resume headline"
                        maxLength={180}
                        name="headline"
                        setValue={setValue}
                        value={draft.headline}
                      />
                    </div>
                  </section>

                  <section className={styles.formSection}>
                    <h3>Profile and skills</h3>
                    <FormInputTextarea<ResumeBuilderFormFields>
                      errors={errors}
                      label="Professional summary"
                      maxLength={2000}
                      name="summary"
                      rows={4}
                      setValue={setValue}
                      value={draft.summary}
                    />
                    {isDraftCurrent && (
                      <SummaryAssistant
                        key={JSON.stringify([
                          generatedOpportunity.id,
                          draft.summary,
                          draft.skills,
                        ])}
                        role={generatedOpportunity.title}
                        skills={draft.skills}
                        summary={draft.summary}
                        apply={value => {
                          setValue("summary", value, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                          changeHandler();
                        }}
                      />
                    )}
                    <FormInputTextarea<ResumeBuilderFormFields>
                      errors={errors}
                      label="Skills (comma-separated)"
                      maxLength={2000}
                      name="skills"
                      rows={3}
                      setValue={setValue}
                      value={draft.skills}
                    />
                  </section>

                  <section className={styles.formSection}>
                    <h3>Experience and education</h3>
                    <p className={styles.fieldHint}>
                      Edit or remove lines to tailor the order and emphasis.
                    </p>
                    <FormInputTextarea<ResumeBuilderFormFields>
                      errors={errors}
                      label="Experience highlights (one entry per line)"
                      maxLength={8000}
                      name="experienceHighlights"
                      rows={6}
                      setValue={setValue}
                      value={draft.experienceHighlights}
                    />
                    <FormInputTextarea<ResumeBuilderFormFields>
                      errors={errors}
                      label="Education (one entry per line)"
                      maxLength={4000}
                      name="educationHighlights"
                      rows={4}
                      setValue={setValue}
                      value={draft.educationHighlights}
                    />
                  </section>

                  <section className={styles.formSection}>
                    <h3>Additional sections</h3>
                    <div className={styles.fieldGrid}>
                      <FormInputTextarea<ResumeBuilderFormFields>
                        errors={errors}
                        label="Projects (one entry per line)"
                        maxLength={4000}
                        name="projects"
                        rows={4}
                        setValue={setValue}
                        value={draft.projects}
                      />
                      <FormInputTextarea<ResumeBuilderFormFields>
                        errors={errors}
                        label="Certifications (one entry per line)"
                        maxLength={2000}
                        name="certificationHighlights"
                        rows={4}
                        setValue={setValue}
                        value={draft.certificationHighlights}
                      />
                      <FormInputTextarea<ResumeBuilderFormFields>
                        errors={errors}
                        label="Languages (one entry per line)"
                        maxLength={2000}
                        name="languages"
                        rows={3}
                        setValue={setValue}
                        value={draft.languages}
                      />
                    </div>
                  </section>

                  <div className={styles.approvalFooter}>
                    {isApproved && (
                      <span className={styles.approvedBadge}>
                        <i aria-hidden="true" className="pi pi-check-circle" />
                        Approved copy saved
                      </span>
                    )}
                    <SharedButton
                      type="button"
                      label="Save draft"
                      disabled={!isDraftCurrent}
                      onClick={saveDraft}
                    />
                    <SharedButton
                      disabled={!isDraftCurrent}
                      icon="pi pi-check"
                      label={
                        isApproved
                          ? "Re-approve current draft"
                          : "Approve this version"
                      }
                      type="submit"
                    />
                  </div>
                </form>

                <aside
                  aria-labelledby="resume-comparison-heading"
                  className={styles.comparisonCard}
                >
                  <p className={styles.eyebrow}>Profile comparison</p>
                  <h2 id="resume-comparison-heading">What changed?</h2>
                  <p>
                    Differences between your saved profile and this draft. Check
                    that every change is accurate.
                  </p>
                  {profileChanges.length === 0 ? (
                    <p className={styles.noChanges}>
                      No text changes from your saved profile yet.
                    </p>
                  ) : (
                    <ul className={styles.changeList}>
                      {profileChanges.map(change => (
                        <li className={styles.changeItem} key={change.field}>
                          <h3>{change.field}</h3>
                          <div className={styles.changeValues}>
                            <div>
                              <span>Profile</span>
                              <p>{change.profileValue || "Not provided"}</p>
                            </div>
                            <div>
                              <span>Draft</span>
                              <p>{change.draftValue || "Removed"}</p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className={styles.comparisonNote}>
                    The initial draft reorders skills already in your profile
                    and fills an empty headline with the selected target role.
                    Review all content before approval.
                  </p>
                </aside>
              </div>

              <section
                aria-labelledby="resume-preview-heading"
                className={styles.previewCard}
              >
                <div className={styles.previewTop}>
                  <div>
                    <p className={styles.eyebrow}>Step 3</p>
                    <h2 id="resume-preview-heading">Resume preview</h2>
                    <p>
                      In-app HTML preview for {generatedOpportunity.title} ·
                      style: {generatedTemplate.name}
                    </p>
                  </div>
                  <span className={styles.previewBadge}>
                    <i aria-hidden="true" className="pi pi-eye" />
                    Not a PDF
                  </span>
                </div>

                <article
                  className={`${styles.resumePreview} ${getTemplateStyleClass(
                    generatedTemplate.id,
                  )}`}
                >
                  <header className={styles.resumeHeader}>
                    <h3>{draft.fullName}</h3>
                    {draft.headline && <p>{draft.headline}</p>}
                    <p className={styles.contactLine}>
                      {[draft.location, draft.email, draft.phone]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </header>
                  {draft.summary.trim() && (
                    <section>
                      <h4>Profile</h4>
                      <p className={styles.previewParagraph}>{draft.summary}</p>
                    </section>
                  )}
                  {skillItems.length > 0 && (
                    <section>
                      <h4>Skills</h4>
                      <ul className={styles.skillList}>
                        {skillItems.map((skill, index) => (
                          <li key={`${skill}-${index}`}>{skill}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {experienceLines.length > 0 && (
                    <section>
                      <h4>Experience</h4>
                      <ul className={styles.previewList}>
                        {experienceLines.map((line, index) => (
                          <li key={`${line}-${index}`}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {educationLines.length > 0 && (
                    <section>
                      <h4>Education</h4>
                      <ul className={styles.previewList}>
                        {educationLines.map((line, index) => (
                          <li key={`${line}-${index}`}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {projectLines.length > 0 && (
                    <section>
                      <h4>Projects</h4>
                      <ul className={styles.previewList}>
                        {projectLines.map((line, index) => (
                          <li key={`${line}-${index}`}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {certificationLines.length > 0 && (
                    <section>
                      <h4>Certifications</h4>
                      <ul className={styles.previewList}>
                        {certificationLines.map((line, index) => (
                          <li key={`${line}-${index}`}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {languageLines.length > 0 && (
                    <section>
                      <h4>Languages</h4>
                      <ul className={styles.previewList}>
                        {languageLines.map((line, index) => (
                          <li key={`${line}-${index}`}>{line}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </article>

                <div className={styles.previewFooter}>
                  <p>
                    The downloaded source is a generated LaTeX sample; it does
                    not merge or compile your selected template.
                  </p>
                  <SharedButton
                    disabled={!isApproved || !isDraftCurrent}
                    icon="pi pi-download"
                    label="Download sample .tex"
                    onClick={handleDownload}
                  />
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
};
