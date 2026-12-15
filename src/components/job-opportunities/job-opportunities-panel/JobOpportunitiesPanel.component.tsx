import { useEffect, useMemo, useState, type ReactElement } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { SelectItemOptionsType } from "primereact/selectitem";
import { Link } from "react-router-dom";
import { FeedbackState } from "components/shared/feedback-state/FeedbackState.component";
import FormDropdown from "components/shared/Form/inputs/form-dropdown/FormDropdown.component";
import FormInputText from "components/shared/Form/inputs/form-input-text/FormInputText.component";
import SharedButton from "components/shared/button/SharedButton.component";
import {
  filterAndSortJobOpportunities,
  getJobOpportunityMatchScore,
  loadJobOpportunityBookmarks,
  saveJobOpportunityBookmarks,
} from "helpers";
import { loadJobPreferences } from "helpers/job-preferences/jobPreferences.storage";
import { sampleJobOpportunities } from "helpers/job-opportunities/jobOpportunityData";
import type { JobOpportunityFilters } from "types/form/job-opportunities/JobOpportunityFilters.type";
import type { JobOpportunity } from "types/job-opportunities/JobOpportunity.type";
import type {
  ContractType,
  ExperienceLevel,
  JobPreferences,
  WorkMode,
} from "types/job-preferences/JobPreferences.type";
import styles from "./JobOpportunitiesPanel.component.module.css";

const pageSize = 6;

const defaultFilters: JobOpportunityFilters = {
  contractType: "all",
  experienceLevel: "all",
  location: "all",
  query: "",
  sortBy: "match",
  workMode: "all",
};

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

const workModeOptions: SelectItemOptionsType = [
  { label: "Any work mode", value: "all" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
  { label: "On-site", value: "on-site" },
];

const contractTypeOptions: SelectItemOptionsType = [
  { label: "Any contract", value: "all" },
  { label: "Full-time", value: "full-time" },
  { label: "Part-time", value: "part-time" },
  { label: "Contract", value: "contract" },
  { label: "Temporary", value: "temporary" },
  { label: "Internship", value: "internship" },
];

const experienceLevelOptions: SelectItemOptionsType = [
  { label: "Any experience", value: "all" },
  { label: "Entry level", value: "entry" },
  { label: "Mid-level", value: "mid" },
  { label: "Senior", value: "senior" },
  { label: "Lead / manager", value: "lead" },
  { label: "Executive", value: "executive" },
];

const sortOptions: SelectItemOptionsType = [
  { label: "Best preference fit", value: "match" },
  { label: "Newest first", value: "newest" },
  { label: "Company: A to Z", value: "company" },
];

const formatSalary = (opportunity: JobOpportunity): string => {
  const { currency, maxAnnual, minAnnual } = opportunity.salaryRange;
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
    month: "short",
  }).format(new Date(postedAt));

export const JobOpportunitiesPanel = (): ReactElement => {
  const [preferences, setPreferences] = useState<JobPreferences | null>(null);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [bookmarksReady, setBookmarksReady] = useState(false);
  const [bookmarkError, setBookmarkError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const {
    control,
    formState: { errors },
    reset,
    setValue,
  } = useForm<JobOpportunityFilters>({ defaultValues: defaultFilters });
  const watchedFilters = useWatch({ control });
  const filters = useMemo<JobOpportunityFilters>(
    () => ({
      contractType: watchedFilters.contractType ?? "all",
      experienceLevel: watchedFilters.experienceLevel ?? "all",
      location: watchedFilters.location ?? "all",
      query: watchedFilters.query ?? "",
      sortBy: watchedFilters.sortBy ?? "match",
      workMode: watchedFilters.workMode ?? "all",
    }),
    [
      watchedFilters.contractType,
      watchedFilters.experienceLevel,
      watchedFilters.location,
      watchedFilters.query,
      watchedFilters.sortBy,
      watchedFilters.workMode,
    ],
  );

  useEffect(() => {
    let isMounted = true;
    const loadingFrame = window.requestAnimationFrame(() => {
      try {
        const preferenceResult = loadJobPreferences();
        const bookmarkResult = loadJobOpportunityBookmarks();
        if (!isMounted) {
          return;
        }
        setPreferences(preferenceResult.preferences);
        setPreferencesError(preferenceResult.errorMessage);
        setBookmarkedIds(bookmarkResult.bookmarkedIds);
        setBookmarkError(bookmarkResult.errorMessage);
        setBookmarksReady(true);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        setLoadError(
          error instanceof Error
            ? `Opportunities could not be initialized: ${error.message}`
            : "Opportunities could not be initialized because of an unexpected error.",
        );
      }
    });

    return () => {
      isMounted = false;
      window.cancelAnimationFrame(loadingFrame);
    };
  }, []);

  const locationOptions: SelectItemOptionsType = [
    { label: "Any location", value: "all" },
    ...Array.from(
      new Set(sampleJobOpportunities.map(opportunity => opportunity.location)),
    )
      .sort((first, second) => first.localeCompare(second))
      .map(location => ({ label: location, value: location })),
  ];

  const filteredOpportunities = useMemo(
    () =>
      preferences
        ? filterAndSortJobOpportunities(
            sampleJobOpportunities,
            filters,
            bookmarkedIds,
            preferences,
            showBookmarkedOnly,
          )
        : [],
    [bookmarkedIds, filters, preferences, showBookmarkedOnly],
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredOpportunities.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const visibleOpportunities = filteredOpportunities.slice(
    startIndex,
    startIndex + pageSize,
  );

  const clearFilters = (): void => {
    reset(defaultFilters);
    setShowBookmarkedOnly(false);
    setCurrentPage(1);
  };

  const toggleBookmark = async (opportunityId: string): Promise<void> => {
    const nextBookmarkedIds = bookmarkedIds.includes(opportunityId)
      ? bookmarkedIds.filter(id => id !== opportunityId)
      : [...bookmarkedIds, opportunityId];

    try {
      const errorMessage = await saveJobOpportunityBookmarks(nextBookmarkedIds);
      setBookmarkError(errorMessage);
      if (errorMessage === null) {
        setBookmarkedIds(nextBookmarkedIds);
      }
    } catch (error) {
      setBookmarkError(
        error instanceof Error
          ? `This opportunity could not be bookmarked: ${error.message}`
          : "This opportunity could not be bookmarked because of an unexpected error.",
      );
    }
  };

  if (loadError) {
    return (
      <FeedbackState
        message={loadError}
        status="error"
        title="Opportunities unavailable"
      />
    );
  }

  if (!preferences || !bookmarksReady) {
    return (
      <FeedbackState
        message="Loading sample opportunities and saved preferences from your account."
        status="loading"
        title="Loading opportunities"
      />
    );
  }

  return (
    <div className={styles.panel}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Career opportunities</p>
        <h1>Matching job opportunities</h1>
        <p className={styles.description}>
          Explore sample roles, refine the list, and save opportunities to your
          account. Preference-fit estimates compare only the criteria you saved;
          they are not AI assessments.
        </p>
      </header>

      <aside aria-label="Sample data information" className={styles.disclosure}>
        <i aria-hidden="true" className="pi pi-info-circle" />
        <p>
          <strong>Demo listings only.</strong> These illustrative opportunities
          are not live job postings and were not retrieved from external
          sources. Bookmarks are stored only in your account.
        </p>
      </aside>

      {preferencesError && (
        <FeedbackState
          message={preferencesError}
          status="error"
          title="Saved preferences could not be read"
        />
      )}
      {bookmarkError && (
        <FeedbackState
          message={bookmarkError}
          status="error"
          title="Bookmarks could not be read or saved"
        />
      )}

      {preferences.jobTitles.length === 0 &&
        preferences.contractTypes.length === 0 &&
        preferences.workModes.length === 0 &&
        preferences.locations.length === 0 && (
          <aside className={styles.preferencePrompt}>
            <p>
              Add preferences to see an illustrative fit estimate for each
              sample role.
            </p>
            <Link to="/app/preferences">Set job preferences</Link>
          </aside>
        )}

      <section
        aria-label="Search and filter opportunities"
        className={styles.filterPanel}
      >
        <form
          className={styles.filters}
          onChange={() => setCurrentPage(1)}
          onSubmit={event => event.preventDefault()}
        >
          <FormInputText<JobOpportunityFilters>
            className={`${styles.filterField} ${styles.searchField}`}
            errors={errors}
            label="Search roles"
            name="query"
            placeholder="Title, company, location, or skill"
            setValue={setValue}
            type="search"
            value={filters.query}
          />
          <FormDropdown<JobOpportunityFilters>
            className={styles.filterField}
            errors={errors}
            label="Location"
            name="location"
            options={locationOptions}
            setValue={setValue}
            value={filters.location}
          />
          <FormDropdown<JobOpportunityFilters>
            className={styles.filterField}
            errors={errors}
            label="Work mode"
            name="workMode"
            options={workModeOptions}
            setValue={setValue}
            value={filters.workMode}
          />
          <FormDropdown<JobOpportunityFilters>
            className={styles.filterField}
            errors={errors}
            label="Contract"
            name="contractType"
            options={contractTypeOptions}
            setValue={setValue}
            value={filters.contractType}
          />
          <FormDropdown<JobOpportunityFilters>
            className={styles.filterField}
            errors={errors}
            label="Experience"
            name="experienceLevel"
            options={experienceLevelOptions}
            setValue={setValue}
            value={filters.experienceLevel}
          />
          <FormDropdown<JobOpportunityFilters>
            className={styles.filterField}
            errors={errors}
            label="Sort by"
            name="sortBy"
            options={sortOptions}
            setValue={setValue}
            value={filters.sortBy}
          />
        </form>
        <div className={styles.filterActions}>
          <SharedButton
            appearance="secondary"
            icon={showBookmarkedOnly ? "pi pi-list" : "pi pi-bookmark"}
            label={
              showBookmarkedOnly
                ? "Show all opportunities"
                : `Saved (${bookmarkedIds.length})`
            }
            onClick={() => {
              setShowBookmarkedOnly(current => !current);
              setCurrentPage(1);
            }}
            type="button"
          />
          <SharedButton
            appearance="text"
            label="Clear filters"
            onClick={clearFilters}
            type="button"
          />
        </div>
      </section>

      <section aria-labelledby="results-heading" className={styles.results}>
        <div className={styles.resultsHeader}>
          <div>
            <h2 id="results-heading">Sample opportunities</h2>
            <p>
              {filteredOpportunities.length
                ? `Showing ${startIndex + 1}–${Math.min(
                    startIndex + pageSize,
                    filteredOpportunities.length,
                  )} of ${filteredOpportunities.length}`
                : "No sample opportunities found"}
            </p>
          </div>
          <span className={styles.sampleCount}>
            {filteredOpportunities.length} results
          </span>
        </div>

        {visibleOpportunities.length > 0 ? (
          <>
            <div className={styles.opportunityGrid}>
              {visibleOpportunities.map(opportunity => {
                const isBookmarked = bookmarkedIds.includes(opportunity.id);
                const matchScore = getJobOpportunityMatchScore(
                  opportunity,
                  preferences,
                );

                return (
                  <article
                    className={styles.opportunityCard}
                    key={opportunity.id}
                  >
                    <div className={styles.cardHeader}>
                      <div className={styles.titleGroup}>
                        <span className={styles.demoBadge}>Sample role</span>
                        <h3>{opportunity.title}</h3>
                        <p>{opportunity.company}</p>
                      </div>
                      <SharedButton
                        appearance="text"
                        aria-label={`${isBookmarked ? "Remove bookmark from" : "Bookmark"} ${opportunity.title}`}
                        aria-pressed={isBookmarked}
                        className={styles.bookmarkButton}
                        icon="pi pi-bookmark"
                        onClick={() => toggleBookmark(opportunity.id)}
                        type="button"
                      />
                    </div>

                    <div className={styles.metadata}>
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
                        <i aria-hidden="true" className="pi pi-calendar" />
                        Posted {formatPostedDate(opportunity.postedAt)}
                      </span>
                    </div>

                    <p className={styles.summary}>{opportunity.summary}</p>

                    <div className={styles.skills} aria-label="Role skills">
                      {opportunity.skills.map(skill => (
                        <span className={styles.skill} key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className={styles.cardFooter}>
                      <div>
                        <p className={styles.salaryLabel}>
                          Estimated annual salary
                        </p>
                        <p className={styles.salary}>
                          {formatSalary(opportunity)}
                        </p>
                        <p className={styles.experience}>
                          {experienceLevelLabels[opportunity.experienceLevel]}
                        </p>
                      </div>
                      <div className={styles.match}>
                        {matchScore === null ? (
                          <span className={styles.matchUnavailable}>
                            Add preferences for a fit estimate
                          </span>
                        ) : (
                          <>
                            <span className={styles.matchLabel}>
                              Preference fit <strong>{matchScore}%</strong>
                            </span>
                            <span
                              aria-label={`Preference fit estimate: ${matchScore}%`}
                              aria-valuemax={100}
                              aria-valuemin={0}
                              aria-valuenow={matchScore}
                              className={styles.matchTrack}
                              role="progressbar"
                            >
                              <span
                                className={styles.matchFill}
                                style={{ width: `${matchScore}%` }}
                              />
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <Link
                      className={styles.detailsLink}
                      to={`/app/opportunities/${encodeURIComponent(opportunity.id)}`}
                    >
                      View details
                      <i aria-hidden="true" className="pi pi-arrow-right" />
                    </Link>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Opportunity result pages"
                className={styles.pagination}
              >
                <SharedButton
                  appearance="secondary"
                  disabled={safePage === 1}
                  icon="pi pi-chevron-left"
                  label="Previous"
                  onClick={() => setCurrentPage(safePage - 1)}
                />
                <span aria-current="page">
                  Page {safePage} of {totalPages}
                </span>
                <SharedButton
                  appearance="secondary"
                  disabled={safePage === totalPages}
                  icon="pi pi-chevron-right"
                  iconPos="right"
                  label="Next"
                  onClick={() => setCurrentPage(safePage + 1)}
                />
              </nav>
            )}
          </>
        ) : (
          <FeedbackState
            action={
              <SharedButton
                label={
                  showBookmarkedOnly
                    ? "Show all opportunities"
                    : "Clear filters"
                }
                onClick={
                  showBookmarkedOnly
                    ? () => setShowBookmarkedOnly(false)
                    : clearFilters
                }
              />
            }
            message={
              showBookmarkedOnly
                ? "Bookmark a sample role to find it here later."
                : "Try a different search or remove one of the selected filters."
            }
            status="empty"
            title={
              showBookmarkedOnly
                ? "No saved opportunities yet"
                : "No matching opportunities"
            }
          />
        )}
      </section>
    </div>
  );
};

export default JobOpportunitiesPanel;
