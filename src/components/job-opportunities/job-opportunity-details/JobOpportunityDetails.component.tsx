import { useEffect, useState, type ReactElement } from "react";
import { Link, useParams } from "react-router-dom";
import { FeedbackState } from "components/shared/feedback-state/FeedbackState.component";
import SharedButton from "components/shared/button/SharedButton.component";
import { getJobOpportunityMatchAnalysis } from "helpers";
import { loadJobPreferences } from "helpers/job-preferences/jobPreferences.storage";
import { sampleJobOpportunities } from "helpers/job-opportunities/jobOpportunityData";
import type {
  ContractType,
  ExperienceLevel,
  JobPreferences,
  SalaryCurrency,
  WorkMode,
} from "types/job-preferences/JobPreferences.type";
import styles from "./JobOpportunityDetails.component.module.css";

const workModeLabels: Record<WorkMode, string> = {
  "on-site": "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

const contractTypeLabels: Record<ContractType, string> = {
  contract: "Contract",
  "full-time": "Full-time",
  internship: "Internship",
  "part-time": "Part-time",
  temporary: "Temporary",
};

const experienceLevelLabels: Record<ExperienceLevel, string> = {
  any: "Any level",
  entry: "Entry level",
  executive: "Executive",
  lead: "Lead / manager",
  mid: "Mid-level",
  senior: "Senior",
};

const formatSalary = (
  minAnnual: number,
  maxAnnual: number,
  currency: SalaryCurrency,
): string => {
  const formatter = new Intl.NumberFormat(undefined, {
    currency,
    maximumFractionDigits: 0,
    style: "currency",
  });
  return `${formatter.format(minAnnual)} – ${formatter.format(maxAnnual)} / year`;
};

const formatPostedDate = (postedAt: string): string =>
  new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(postedAt));

const getCompanyInitials = (company: string): string =>
  company
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0))
    .join("")
    .toUpperCase();

export const JobOpportunityDetails = (): ReactElement => {
  const { opportunityId } = useParams<{ opportunityId: string }>();
  const opportunity = sampleJobOpportunities.find(
    item => item.id === opportunityId,
  );
  const [preferences, setPreferences] = useState<JobPreferences | null>(null);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showApplyNotice, setShowApplyNotice] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadingFrame = window.requestAnimationFrame(() => {
      try {
        const result = loadJobPreferences();
        if (!isMounted) {
          return;
        }
        if (result.errorMessage) {
          setPreferencesError(result.errorMessage);
          return;
        }
        setPreferences(result.preferences);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        setLoadError(
          error instanceof Error
            ? `Job details could not be initialized: ${error.message}`
            : "Job details could not be initialized because of an unexpected error.",
        );
      }
    });

    return () => {
      isMounted = false;
      window.cancelAnimationFrame(loadingFrame);
    };
  }, []);

  if (!opportunity) {
    return (
      <FeedbackState
        action={
          <Link className={styles.actionLink} to="/app/opportunities">
            Back to opportunities
          </Link>
        }
        message="This opportunity may have been removed or the address may be incorrect."
        status="empty"
        title="Opportunity not found"
      />
    );
  }

  if (loadError) {
    return (
      <FeedbackState
        message={loadError}
        status="error"
        title="Job details unavailable"
      />
    );
  }

  if (!preferences && !preferencesError) {
    return (
      <FeedbackState
        message="Loading saved preferences for the matching analysis."
        status="loading"
        title="Loading job details"
      />
    );
  }

  const matchAnalysis = preferences
    ? getJobOpportunityMatchAnalysis(opportunity, preferences)
    : null;

  return (
    <div className={styles.panel}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link to="/app/opportunities">Opportunities</Link>
        <i aria-hidden="true" className="pi pi-angle-right" />
        <span aria-current="page">{opportunity.title}</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.heroTop}>
          <div className={styles.companyIdentity}>
            <span aria-hidden="true" className={styles.companyMark}>
              {getCompanyInitials(opportunity.company)}
            </span>
            <div className={styles.heroText}>
              <p className={styles.eyebrow}>Sample opportunity</p>
              <h1>{opportunity.title}</h1>
              <p className={styles.company}>{opportunity.company}</p>
            </div>
          </div>
          <div className={styles.salaryBlock}>
            <span>Estimated annual salary</span>
            <strong>
              {formatSalary(
                opportunity.salaryRange.minAnnual,
                opportunity.salaryRange.maxAnnual,
                opportunity.salaryRange.currency,
              )}
            </strong>
          </div>
        </div>
        <div aria-label="Opportunity details" className={styles.metadata}>
          <span>
            <i aria-hidden="true" className="pi pi-map-marker" />
            {opportunity.location}
          </span>
          <span>
            <i aria-hidden="true" className="pi pi-briefcase" />
            {workModeLabels[opportunity.workMode]}
          </span>
          <span>
            <i aria-hidden="true" className="pi pi-clock" />
            {contractTypeLabels[opportunity.contractType]}
          </span>
          <span>
            <i aria-hidden="true" className="pi pi-user" />
            {experienceLevelLabels[opportunity.experienceLevel]}
          </span>
          <span>
            <i aria-hidden="true" className="pi pi-calendar" />
            Posted {formatPostedDate(opportunity.postedAt)}
          </span>
        </div>
        <div className={styles.heroActions}>
          {opportunity.sourceUrl ? (
            <a
              className={styles.applyLink}
              href={opportunity.sourceUrl}
              rel="noreferrer"
              target="_blank"
            >
              Apply on employer site
              <i aria-hidden="true" className="pi pi-arrow-up-right" />
            </a>
          ) : (
            <SharedButton
              className={styles.applyButton}
              icon="pi pi-send"
              label="Apply"
              onClick={() => setShowApplyNotice(true)}
            />
          )}
          <Link className={styles.heroBackLink} to="/app/opportunities">
            Back to all opportunities
            <i aria-hidden="true" className="pi pi-arrow-right" />
          </Link>
        </div>
        {showApplyNotice && !opportunity.sourceUrl && (
          <p aria-live="polite" className={styles.applyNotice} role="status">
            This is a demo listing. No application was submitted or sent to an
            employer.
          </p>
        )}
      </header>

      {preferencesError && (
        <FeedbackState
          message={preferencesError}
          status="error"
          title="Saved preferences could not be read"
        />
      )}

      <div className={styles.contentGrid}>
        <div className={styles.detailsColumn}>
          <section aria-labelledby="about-heading" className={styles.card}>
            <h2 id="about-heading">About this role</h2>
            <p className={styles.description}>{opportunity.description}</p>

            <h3>What you will do</h3>
            <ul className={styles.list}>
              {opportunity.responsibilities.map(responsibility => (
                <li key={responsibility}>{responsibility}</li>
              ))}
            </ul>

            <h3>What you will bring</h3>
            <ul className={styles.list}>
              {opportunity.qualifications.map(qualification => (
                <li key={qualification}>{qualification}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="skills-heading" className={styles.card}>
            <h2 id="skills-heading">Skills and related roles</h2>
            <ul aria-label="Skills" className={styles.tags}>
              {opportunity.skills.map(skill => (
                <li className={styles.tag} key={skill}>
                  {skill}
                </li>
              ))}
            </ul>
            <h3>Related titles</h3>
            <ul className={styles.relatedTitles}>
              {opportunity.relatedTitles.map(title => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="source-heading" className={styles.card}>
            <h2 id="source-heading">Listing source</h2>
            <p className={styles.sourceName}>CareerMatch sample data</p>
            {opportunity.sourceUrl ? (
              <a
                className={styles.actionLink}
                href={opportunity.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                View original posting
                <i aria-hidden="true" className="pi pi-external-link" />
              </a>
            ) : (
              <p className={styles.sourceUnavailable}>
                No external source link is connected to this sample listing.
              </p>
            )}
          </section>
        </div>

        <aside aria-labelledby="analysis-heading" className={styles.analysisCard}>
          <div className={styles.analysisIntro}>
            <span aria-hidden="true" className={styles.analysisIcon}>
              <i className="pi pi-chart-bar" />
            </span>
            <p className={styles.eyebrow}>Your match overview</p>
            <h2 id="analysis-heading">Preference-fit analysis</h2>
            <p className={styles.analysisDisclosure}>
              A transparent estimate based on your saved criteria, not an AI
              assessment or hiring recommendation.
            </p>
          </div>

          <div className={styles.analysisBody}>
            {preferencesError ? (
              <div className={styles.noPreferences}>
                <p>
                  The analysis is unavailable until your saved preferences can
                  be read.
                </p>
                <Link className={styles.actionLink} to="/app/preferences">
                  Review saved preferences
                </Link>
              </div>
            ) : matchAnalysis && matchAnalysis.score !== null ? (
              <>
                <div className={styles.scorePanel}>
                  <div
                    aria-label={`Preference fit score: ${matchAnalysis.score}%`}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={matchAnalysis.score}
                    className={styles.scoreRing}
                    role="meter"
                    style={{
                      background: `conic-gradient(var(--cm-color-brand) ${matchAnalysis.score}%, var(--cm-color-surface-muted) 0)`,
                    }}
                  >
                    <span aria-hidden="true">{matchAnalysis.score}%</span>
                  </div>
                  <div className={styles.scoreCopy}>
                    <strong>Fit estimate</strong>
                    <span>
                      Based on {matchAnalysis.criteria.length} configured{" "}
                      {matchAnalysis.criteria.length === 1 ? "criterion" : "criteria"}
                    </span>
                  </div>
                </div>
                <p className={styles.weightNote}>
                  Criteria weights are normalized across your configured
                  preferences.
                </p>
                <ul className={styles.criteriaList}>
                  {matchAnalysis.criteria.map(criterion => (
                    <li
                      className={`${styles.criterion} ${
                        criterion.matches
                          ? styles.criterionAligned
                          : styles.criterionUnaligned
                      }`}
                      key={criterion.id}
                    >
                      <div className={styles.criterionHeader}>
                        <h3>{criterion.label}</h3>
                        <span className={styles.weight}>
                          {criterion.weight}% weight
                        </span>
                      </div>
                      <p className={styles.explanation}>
                        {criterion.explanation}
                      </p>
                      <span
                        className={
                          criterion.matches ? styles.aligned : styles.notAligned
                        }
                      >
                        <i
                          aria-hidden="true"
                          className={
                            criterion.matches
                              ? "pi pi-check-circle"
                              : "pi pi-times-circle"
                          }
                        />
                        {criterion.matches ? "Aligned" : "Not aligned"}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className={styles.noPreferences}>
                <p>
                  Save at least one role, location, work mode, contract,
                  experience, or salary preference to see a fit estimate.
                </p>
                <Link className={styles.actionLink} to="/app/preferences">
                  Set job preferences
                  <i aria-hidden="true" className="pi pi-arrow-right" />
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
