import * as yup from "yup";
import { candidateProfileSchema } from "./candidateProfileSchema";
import type { CandidateProfileFormFields } from "types";

const storageKey = "careermatch-ai.candidate-profile.v1";

export type CandidateProfileLoadResult = {
  errorMessage: string | null;
  profile: CandidateProfileFormFields;
};

export const createEmptyCandidateProfile =
  (): CandidateProfileFormFields => ({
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
    const storedProfile = window.localStorage.getItem(storageKey);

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

export const saveCandidateProfile = (
  profile: CandidateProfileFormFields,
): string | null => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(profile));
    return null;
  } catch (error) {
    if (error instanceof DOMException) {
      return "The browser could not save your profile. Check your storage settings and try again.";
    }

    throw error;
  }
};
