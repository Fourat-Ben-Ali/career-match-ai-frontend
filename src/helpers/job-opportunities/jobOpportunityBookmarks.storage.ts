import { api, cache, records } from "helpers/api";
import { sampleJobOpportunities } from "./jobOpportunityData";

const storageKey = "job-opportunity-bookmarks";

export type JobOpportunityBookmarksLoadResult = {
  bookmarkedIds: string[];
  errorMessage: string | null;
};

export const loadJobOpportunityBookmarks =
  (): JobOpportunityBookmarksLoadResult => {
    try {
      const storedBookmarks = records.get(storageKey) ?? null;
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
        sampleJobOpportunities.some(job => job.id === bookmark),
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

export const saveJobOpportunityBookmarks = async (
  bookmarkedIds: string[],
): Promise<string | null> => {
  try {
    const previous = loadJobOpportunityBookmarks().bookmarkedIds;
    for (const id of new Set([...previous, ...bookmarkedIds]))
      if (previous.includes(id) !== bookmarkedIds.includes(id))
        await api(
          "bookmarks/" + encodeURIComponent(id),
          bookmarkedIds.includes(id) ? "PUT" : "DELETE",
        );
    cache(storageKey, bookmarkedIds);
    return null;
  } catch (e) {
    return String(e);
  }
};
