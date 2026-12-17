import { Handoff } from "pages/Flow";
import { useState, type ReactElement } from "react";
import { Link, useParams } from "react-router-dom";
import { FeedbackState, SharedButton } from "components/shared";
import {
  createEmptyCandidateProfile,
  hasResumeSourceContent,
  loadCandidateProfile,
  recordSimulatedApplication,
} from "helpers";
import { useOutletContext } from "react-router-dom";
import type { JobOpportunity as RouteJob } from "types/job-opportunities/JobOpportunity.type";
import type { CandidateProfileFormFields } from "types/form/candidate-profile/CandidateProfileFormFields.type";
import type { SimulatedApplicationRecord } from "types";
import styles from "./ApplicationAssistant.component.module.css";

type PreparationStep = 1 | 2 | 3;

type CandidateProfileState = {
  errorMessage: string | null;
  profile: CandidateProfileFormFields;
};

const loadProfile = (): CandidateProfileState => {
  try {
    return loadCandidateProfile();
  } catch (error) {
    return {
      errorMessage:
        error instanceof Error
          ? `Candidate details could not be loaded: ${error.message}`
          : "Candidate details could not be loaded because of an unexpected error.",
      profile: createEmptyCandidateProfile(),
    };
  }
};

const displayValue = (value: string): string => value.trim() || "Not provided";

const steps = [
  { id: 1, label: "Review opportunity" },
  { id: 2, label: "Check preparation" },
  { id: 3, label: "Confirm next step" },
] as const;

export const ApplicationAssistant = (): ReactElement => {
  const { opportunityId } = useParams<{ opportunityId: string }>();
  const { job } = useOutletContext<{ job?: RouteJob }>();
  const opportunity = job?.id === opportunityId ? job : undefined;
  const [profileState] = useState(loadProfile);
  const [currentStep, setCurrentStep] = useState<PreparationStep>(1);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [simulatedApplication, setSimulatedApplication] =
    useState<SimulatedApplicationRecord | null>(null);
  const [employerPageOpened, setEmployerPageOpened] = useState(false);

  if (!opportunity) {
    return (
      <FeedbackState
        action={
          <Link className={styles.textLink} to="/app/opportunities">
            Back to opportunities
          </Link>
        }
        message="This opportunity may have been removed or the address may be incorrect."
        status="empty"
        title="Opportunity not found"
      />
    );
  }

  const profile = profileState.profile;
  if (opportunity.sourceUrl)
    return (
      <Handoff
        job={opportunity}
        name={[profile?.fullName, profile?.email, profile?.phone]
          .filter(Boolean)
          .join(" · ")}
      />
    );
  const profileReady = Boolean(
    !profileState.errorMessage &&
    profile.fullName.trim() &&
    profile.email.trim() &&
    hasResumeSourceContent(profile),
  );

  const handleRecordDemoOutcome = async (): Promise<void> => {
    if (!hasConfirmed) {
      return;
    }

    try {
      const result = await recordSimulatedApplication(opportunity);
      if (result.errorMessage || !result.application) {
        setActionError(
          result.errorMessage ??
            "The demo outcome could not be saved. No application was recorded.",
        );
        return;
      }

      setSimulatedApplication(result.application);
      setActionError(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? `The demo outcome could not be recorded: ${error.message}`
          : "The demo outcome could not be recorded because of an unexpected error.",
      );
    }
  };

  if (simulatedApplication) {
    return (
      <div className={styles.assistant}>
        <FeedbackState
          action={
            <Link className={styles.textLink} to="/app/opportunities">
              Browse opportunities
            </Link>
          }
          message={`A simulated outcome for ${simulatedApplication.jobTitle} at ${simulatedApplication.company} was saved in your account. No employer was contacted and no application was submitted.`}
          status="success"
          title="Demo outcome recorded"
        />
      </div>
    );
  }

  return (
    <section aria-labelledby="assistant-heading" className={styles.assistant}>
      <nav aria-label="Application preparation progress">
        <ol className={styles.progress}>
          {steps.map(step => (
            <li
              aria-current={currentStep === step.id ? "step" : undefined}
              className={
                currentStep === step.id
                  ? styles.currentStep
                  : currentStep > step.id
                    ? styles.completedStep
                    : undefined
              }
              key={step.id}
            >
              <span className={styles.stepNumber}>{step.id}</span>
              <span>{step.label}</span>
            </li>
          ))}
        </ol>
      </nav>

      <div className={styles.stepContent}>
        {currentStep === 1 && (
          <section aria-labelledby="opportunity-heading">
            <p className={styles.eyebrow}>Step 1 of 3</p>
            <h2 id="opportunity-heading">Review the opportunity</h2>
            <p className={styles.intro}>
              Confirm this is the role you want to prepare for. You can return
              to the listing before continuing.
            </p>
            <dl className={styles.summary}>
              <div>
                <dt>Role</dt>
                <dd>{opportunity.title}</dd>
              </div>
              <div>
                <dt>Company</dt>
                <dd>{opportunity.company}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{opportunity.location}</dd>
              </div>
              <div>
                <dt>Listing source</dt>
                <dd>
                  {opportunity.sourceUrl
                    ? "Official employer page available"
                    : "CareerMatch sample listing"}
                </dd>
              </div>
            </dl>
            <Link
              className={styles.textLink}
              to={`/app/opportunities/${opportunity.id}`}
            >
              Return to the opportunity details
            </Link>
          </section>
        )}

        {currentStep === 2 && (
          <section aria-labelledby="preparation-heading">
            <p className={styles.eyebrow}>Step 2 of 3</p>
            <h2 id="preparation-heading">Check your preparation</h2>
            <p className={styles.intro}>
              Review the candidate details saved in your account. Nothing on
              this page sends them to an employer.
            </p>

            {profileState.errorMessage && (
              <FeedbackState
                message={profileState.errorMessage}
                status="error"
                title="Saved profile unavailable"
              />
            )}

            <dl className={styles.summary}>
              <div>
                <dt>Name</dt>
                <dd>{displayValue(profile.fullName)}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{displayValue(profile.email)}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{displayValue(profile.phone)}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{displayValue(profile.location)}</dd>
              </div>
            </dl>

            <div className={styles.preparationNote}>
              <strong>
                {profileReady
                  ? "Your profile is ready for resume preparation."
                  : "Your profile may need more detail."}
              </strong>
              <p>
                The resume builder creates a session-only draft from your
                profile. This assistant does not attach or send that draft.
              </p>
              <div className={styles.resourceLinks}>
                <Link className={styles.textLink} to="/app/profile">
                  Review candidate profile
                </Link>
                <Link className={styles.textLink} to="/app/resume-builder">
                  Open resume builder
                </Link>
              </div>
            </div>
          </section>
        )}

        {currentStep === 3 && (
          <section aria-labelledby="confirmation-heading">
            <p className={styles.eyebrow}>Step 3 of 3</p>
            <h2 id="confirmation-heading">Confirm your next step</h2>
            <p className={styles.intro}>
              You are preparing for {opportunity.title} at {opportunity.company}
              . Review the outcome before you continue.
            </p>

            <div className={styles.outcomeNotice}>
              {opportunity.sourceUrl ? (
                <p>
                  Continuing opens the employer’s official page in a new tab.
                  CareerMatch will not submit an application or know whether you
                  completed one.
                </p>
              ) : (
                <p>
                  This is a sample listing. Continuing records a simulated
                  outcome in your account only; no employer is contacted.
                </p>
              )}
            </div>

            <label className={styles.confirmation}>
              <input
                checked={hasConfirmed}
                onChange={event => {
                  setHasConfirmed(event.target.checked);
                  setActionError(null);
                }}
                type="checkbox"
              />
              <span>
                I have reviewed the opportunity and preparation details, and I
                understand what will happen next.
              </span>
            </label>

            {actionError && (
              <p className={styles.errorMessage} role="alert">
                {actionError}
              </p>
            )}

            {opportunity.sourceUrl ? (
              hasConfirmed ? (
                <a
                  className={styles.primaryAction}
                  href={opportunity.sourceUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => setEmployerPageOpened(true)}
                >
                  Continue to employer site
                  <i aria-hidden="true" className="pi pi-arrow-up-right" />
                </a>
              ) : (
                <SharedButton
                  disabled
                  icon="pi pi-arrow-up-right"
                  label="Confirm to continue to employer site"
                />
              )
            ) : (
              <SharedButton
                disabled={!hasConfirmed}
                icon="pi pi-send"
                label="Record simulated outcome"
                onClick={handleRecordDemoOutcome}
              />
            )}

            {employerPageOpened && (
              <p
                aria-live="polite"
                className={styles.statusMessage}
                role="status"
              >
                The employer page opened in a new tab. Your application was not
                submitted or tracked by CareerMatch.
              </p>
            )}
          </section>
        )}
      </div>

      <div className={styles.navigation}>
        {currentStep > 1 ? (
          <SharedButton
            appearance="secondary"
            icon="pi pi-arrow-left"
            label="Previous step"
            onClick={() =>
              setCurrentStep((step): PreparationStep => (step === 3 ? 2 : 1))
            }
          />
        ) : (
          <Link className={styles.textLink} to="/app/opportunities">
            Cancel and return to opportunities
          </Link>
        )}
        {currentStep < 3 && (
          <SharedButton
            icon="pi pi-arrow-right"
            label="Continue"
            onClick={() =>
              setCurrentStep((step): PreparationStep => (step === 1 ? 2 : 3))
            }
          />
        )}
      </div>
    </section>
  );
};
