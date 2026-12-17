import type { JobOpportunityFilters } from "types/form/job-opportunities/JobOpportunityFilters.type";
import type {
  JobOpportunityMatchAnalysis,
  JobOpportunityMatchCriterion,
} from "types/job-opportunities/JobOpportunityMatchAnalysis.type";
import type { JobOpportunity } from "types/job-opportunities/JobOpportunity.type";
import type { JobPreferences } from "types/job-preferences/JobPreferences.type";
import type {
  ContractType,
  ExperienceLevel,
  SalaryCurrency,
  WorkMode,
} from "types/job-preferences/JobPreferences.type";

const normalize = (value: string): string => value.trim().toLocaleLowerCase();

const titleMatches = (
  opportunity: JobOpportunity,
  preferredTitles: string[],
): boolean => {
  const opportunityTitles = [
    opportunity.title,
    ...opportunity.relatedTitles,
  ].map(normalize);

  return preferredTitles.some(preferredTitle => {
    const normalizedTitle = normalize(preferredTitle);
    return opportunityTitles.some(
      opportunityTitle =>
        opportunityTitle === normalizedTitle ||
        opportunityTitle.includes(normalizedTitle) ||
        normalizedTitle.includes(opportunityTitle),
    );
  });
};

const locationMatches = (
  opportunity: JobOpportunity,
  preferredLocations: string[],
): boolean =>
  preferredLocations.some(location =>
    normalize(opportunity.location).includes(normalize(location)),
  );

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

const formatCurrency = (value: number, currency: SalaryCurrency): string =>
  new Intl.NumberFormat(undefined, {
    currency,
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value);

const formatSalaryRange = (
  minAnnual: number | null,
  maxAnnual: number | null,
  currency: SalaryCurrency,
): string =>
  `${minAnnual === null ? "no minimum" : formatCurrency(minAnnual, currency)} to ${
    maxAnnual === null ? "no maximum" : formatCurrency(maxAnnual, currency)
  }`;

export const getJobOpportunityMatchAnalysis = (
  opportunity: JobOpportunity,
  preferences: JobPreferences,
): JobOpportunityMatchAnalysis => {
  const criteria: JobOpportunityMatchCriterion[] = [];

  if (preferences.jobTitles.length > 0) {
    const matches =
      opportunity.titleFit === undefined
        ? titleMatches(opportunity, preferences.jobTitles)
        : opportunity.titleFit > 0;
    criteria.push({
      explanation:
        opportunity.titleFit === 1
          ? "Related title included by your discovery preferences."
          : matches
            ? `At least one saved role title matches this role: ${preferences.jobTitles.join(", ")}.`
            : `This role does not match your saved role titles: ${preferences.jobTitles.join(", ")}.`,
      id: "roleTitle",
      label: "Role title",
      matches,
      weight: 30,
    });
  }
  if (preferences.locations.length > 0) {
    const matches = locationMatches(opportunity, preferences.locations);
    criteria.push({
      explanation: `Your saved locations are ${preferences.locations.join(", ")}; this listing is in ${opportunity.location}.`,
      id: "location",
      label: "Location",
      matches,
      weight: 20,
    });
  }
  if (
    workModeLabels[opportunity.workMode] &&
    preferences.workModes.length > 0
  ) {
    const matches = preferences.workModes.includes(opportunity.workMode);
    criteria.push({
      explanation: `Your saved work modes are ${preferences.workModes
        .map(workMode => workModeLabels[workMode])
        .join(", ")}; this listing is ${workModeLabels[opportunity.workMode]}.`,
      id: "workMode",
      label: "Work mode",
      matches,
      weight: 15,
    });
  }
  if (
    contractTypeLabels[opportunity.contractType] &&
    preferences.contractTypes.length > 0
  ) {
    const matches = preferences.contractTypes.includes(
      opportunity.contractType,
    );
    criteria.push({
      explanation: `Your saved contract types are ${preferences.contractTypes
        .map(contractType => contractTypeLabels[contractType])
        .join(
          ", ",
        )}; this listing is ${contractTypeLabels[opportunity.contractType]}.`,
      id: "contractType",
      label: "Contract type",
      matches,
      weight: 15,
    });
  }
  if (
    experienceLevelLabels[opportunity.experienceLevel] &&
    preferences.experienceLevel !== "any"
  ) {
    const matches = preferences.experienceLevel === opportunity.experienceLevel;
    criteria.push({
      explanation: `Your saved experience level is ${experienceLevelLabels[preferences.experienceLevel]}; this listing is ${experienceLevelLabels[opportunity.experienceLevel]}.`,
      id: "experienceLevel",
      label: "Experience level",
      matches,
      weight: 10,
    });
  }

  const { currency, maxAnnual, minAnnual } = preferences.salaryRange;
  if (opportunity.salaryRange && (minAnnual !== null || maxAnnual !== null)) {
    const matches =
      currency === opportunity.salaryRange.currency &&
      (maxAnnual === null || opportunity.salaryRange.minAnnual <= maxAnnual) &&
      (minAnnual === null || opportunity.salaryRange.maxAnnual >= minAnnual);
    criteria.push({
      explanation: `Your saved range is ${formatSalaryRange(minAnnual, maxAnnual, currency)}; this listing shows ${formatSalaryRange(
        opportunity.salaryRange.minAnnual,
        opportunity.salaryRange.maxAnnual,
        opportunity.salaryRange.currency,
      )}.`,
      id: "salaryRange",
      label: "Salary range",
      matches,
      weight: 10,
    });
  }

  if (criteria.length === 0) {
    return { criteria, score: null };
  }

  const totalWeight = criteria.reduce(
    (total, criterion) => total + criterion.weight,
    0,
  );
  const matchedWeight = criteria.reduce(
    (total, criterion) => total + (criterion.matches ? criterion.weight : 0),
    0,
  );

  return {
    criteria,
    score: Math.round((matchedWeight / totalWeight) * 100),
  };
};

export const getJobOpportunityMatchScore = (
  opportunity: JobOpportunity,
  preferences: JobPreferences,
): number | null =>
  getJobOpportunityMatchAnalysis(opportunity, preferences).score;

export const filterAndSortJobOpportunities = (
  opportunities: JobOpportunity[],
  filters: JobOpportunityFilters,
  bookmarkedIds: string[],
  preferences: JobPreferences,
  bookmarkedOnly: boolean,
): JobOpportunity[] => {
  const query = normalize(filters.query);
  const filtered = opportunities.filter(opportunity => {
    const searchableText = normalize(
      [
        opportunity.title,
        opportunity.company,
        opportunity.location,
        opportunity.summary,
        ...opportunity.skills,
      ].join(" "),
    );

    return (
      (!query || searchableText.includes(query)) &&
      (filters.location === "all" ||
        opportunity.location === filters.location) &&
      (filters.workMode === "all" ||
        opportunity.workMode === filters.workMode) &&
      (filters.contractType === "all" ||
        opportunity.contractType === filters.contractType) &&
      (filters.experienceLevel === "all" ||
        opportunity.experienceLevel === filters.experienceLevel) &&
      (!bookmarkedOnly || bookmarkedIds.includes(opportunity.id))
    );
  });

  if (filters.sortBy === "company") {
    return filtered.sort((first, second) =>
      first.company.localeCompare(second.company),
    );
  }

  return filtered.sort((first, second) => {
    if (filters.sortBy === "match") {
      const firstScore = getJobOpportunityMatchScore(first, preferences) ?? -1;
      const secondScore =
        getJobOpportunityMatchScore(second, preferences) ?? -1;
      if (firstScore !== secondScore) {
        return secondScore - firstScore;
      }
    }

    return Date.parse(second.postedAt) - Date.parse(first.postedAt);
  });
};
