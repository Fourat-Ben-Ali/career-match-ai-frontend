import { sampleJobOpportunities } from "./jobOpportunityData";

const storageKey = "careermatch-ai.job-opportunity-bookmarks.v1";
const knownOpportunityIds = new Set(
  sampleJobOpportunities.map(opportunity => opportunity.id),
);

export type JobOpportunityBookmarksLoadResult = {
  bookmarkedIds: string[];
  errorMessage: string | null;
};

export const loadJobOpportunityBookmarks =
  (): JobOpportunityBookmarksLoadResult => {
    try {
      const storedBookmarks = window.localStorage.getItem(storageKey);
      if (storedBookmarks === null) {
        return { bookmarkedIds: [], errorMessage: null };
      }

      const parsedBookmarks: unknown = JSON.parse(storedBookmarks);
      if (
        !Array.isArray(parsedBookmarks) ||
        parsedBookmarks.some(bookmark => typeof bookmark !== "string")
      ) {
        return {
          bookmarkedIds: [],
          errorMessage:
            "Saved bookmarks are unreadable. Use a bookmark button to replace them.",
        };
      }

      const bookmarkedIds = [...new Set(parsedBookmarks)].filter(bookmark =>
        knownOpportunityIds.has(bookmark),
      );
      return { bookmarkedIds, errorMessage: null };
    } catch (error) {
      if (error instanceof DOMException) {
        return {
          bookmarkedIds: [],
          errorMessage:
            "The browser could not access saved bookmarks. Check your storage settings before bookmarking opportunities.",
        };
      }
      if (error instanceof SyntaxError) {
        return {
          bookmarkedIds: [],
          errorMessage:
            "Saved bookmarks are unreadable. Use a bookmark button to replace them.",
        };
      }
      throw error;
    }
  };

export const saveJobOpportunityBookmarks = (
  bookmarkedIds: string[],
): string | null => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(bookmarkedIds));
    return null;
  } catch (error) {
    if (error instanceof DOMException) {
      return "The browser could not save this bookmark. Check your storage settings and try again.";
    }
    throw error;
  }
};
