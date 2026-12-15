import { api, cache, records } from "helpers/api";
import * as yup from "yup";
import { candidateProfileSchema } from "./candidateProfileSchema";
import type { CandidateProfileFormFields } from "types";

const storageKey = "candidate-profile";

export type CandidateProfileLoadResult = {
  errorMessage: string | null;
  profile: CandidateProfileFormFields;
};

export const createEmptyCandidateProfile = (): CandidateProfileFormFields => ({
  certifications: [],
  education: [],
  email: "",
  experience: [],
  fullName: "",
  headline: "",
  languages: [],
  location: "",
  phone: "",
  projects: [],
  skills: [],
  summary: "",
});

export const loadCandidateProfile = (): CandidateProfileLoadResult => {
  try {
    const storedProfile = records.get(storageKey) ?? null;

    if (storedProfile === null) {
      return {
        errorMessage: null,
        profile: createEmptyCandidateProfile(),
      };
    }

    const parsedProfile: unknown = JSON.parse(storedProfile);
    const profile = candidateProfileSchema.validateSync(parsedProfile, {
      abortEarly: false,
      stripUnknown: true,
    });

    return { errorMessage: null, profile };
  } catch (error) {
    if (error instanceof DOMException) {
      return {
        errorMessage:
          "The browser could not access saved profile data. Check your storage settings before saving changes.",
        profile: createEmptyCandidateProfile(),
      };
    }

    if (error instanceof SyntaxError || error instanceof yup.ValidationError) {
      return {
        errorMessage:
          "Saved profile data is incomplete or unreadable. Review the form and save it to replace that data.",
        profile: createEmptyCandidateProfile(),
      };
    }

    throw error;
  }
};

export const saveCandidateProfile = async (
  profile: CandidateProfileFormFields,
): Promise<string | null> => {
  try {
    cache(storageKey, await api("profile", "PUT", profile));
    return null;
  } catch (e) {
    return String(e);
  }
};
