import type { JobOpportunityFilters } from "types/form/job-opportunities/JobOpportunityFilters.type";
import type { JobOpportunity } from "types/job-opportunities/JobOpportunity.type";
import type { JobPreferences } from "types/job-preferences/JobPreferences.type";

const normalize = (value: string): string =>
  value.trim().toLocaleLowerCase();

const titleMatches = (
  opportunity: JobOpportunity,
  preferredTitles: string[],
): boolean => {
  const opportunityTitles = [opportunity.title, ...opportunity.relatedTitles].map(
    normalize,
  );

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

export const getJobOpportunityMatchScore = (
  opportunity: JobOpportunity,
  preferences: JobPreferences,
): number | null => {
  const criteria: Array<{ matches: boolean; weight: number }> = [];

  if (preferences.jobTitles.length > 0) {
    criteria.push({
      matches: titleMatches(opportunity, preferences.jobTitles),
      weight: 30,
    });
  }
  if (preferences.locations.length > 0) {
    criteria.push({
      matches: locationMatches(opportunity, preferences.locations),
      weight: 20,
    });
  }
  if (preferences.workModes.length > 0) {
    criteria.push({
      matches: preferences.workModes.includes(opportunity.workMode),
      weight: 15,
    });
  }
  if (preferences.contractTypes.length > 0) {
    criteria.push({
      matches: preferences.contractTypes.includes(opportunity.contractType),
      weight: 15,
    });
  }
  if (preferences.experienceLevel !== "any") {
    criteria.push({
      matches: preferences.experienceLevel === opportunity.experienceLevel,
      weight: 10,
    });
  }

  const { currency, maxAnnual, minAnnual } = preferences.salaryRange;
  if (minAnnual !== null || maxAnnual !== null) {
    criteria.push({
      matches:
        currency === opportunity.salaryRange.currency &&
        (maxAnnual === null || opportunity.salaryRange.minAnnual <= maxAnnual) &&
        (minAnnual === null || opportunity.salaryRange.maxAnnual >= minAnnual),
      weight: 10,
    });
  }

  if (criteria.length === 0) {
    return null;
  }

  const totalWeight = criteria.reduce((total, criterion) => total + criterion.weight, 0);
  const matchedWeight = criteria.reduce(
    (total, criterion) => total + (criterion.matches ? criterion.weight : 0),
    0,
  );
  return Math.round((matchedWeight / totalWeight) * 100);
};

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
      const secondScore = getJobOpportunityMatchScore(second, preferences) ?? -1;
      if (firstScore !== secondScore) {
        return secondScore - firstScore;
      }
    }

    return Date.parse(second.postedAt) - Date.parse(first.postedAt);
  });
};
