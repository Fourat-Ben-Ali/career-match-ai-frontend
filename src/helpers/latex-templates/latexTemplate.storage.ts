import type {
  LaTeXTemplate,
  LaTeXTemplateLibrary,
} from "types/latex-templates/LaTeXTemplate.type";
import { builtInLaTeXTemplates } from "./latexTemplateData";
import {
  MAX_CUSTOM_LATEX_TEMPLATES,
  MAX_LATEX_TEMPLATE_SIZE_BYTES,
  validateLaTeXTemplateSource,
} from "./latexTemplate.helpers";

const storageKey = "careermatch-ai.latex-template-library.v1";
const builtInTemplateIds = new Set(
  builtInLaTeXTemplates.map(template => template.id),
);

export type LaTeXTemplateLibraryLoadResult = {
  errorMessage: string | null;
  library: LaTeXTemplateLibrary;
};

export const createDefaultLaTeXTemplateLibrary =
  (): LaTeXTemplateLibrary => ({
    customTemplates: [],
    defaultTemplateId: builtInLaTeXTemplates[0].id,
  });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isUploadedTemplate = (value: unknown): value is LaTeXTemplate => {
  if (!isRecord(value)) {
    return false;
  }

  const { description, id, name, origin, source, uploadedAt } = value;
  return (
    typeof description === "string" &&
    typeof id === "string" &&
    id.startsWith("upload-") &&
    typeof name === "string" &&
    name.trim().length > 0 &&
    name.length <= 80 &&
    origin === "uploaded" &&
    typeof source === "string" &&
    source.length > 0 &&
    new Blob([source]).size <= MAX_LATEX_TEMPLATE_SIZE_BYTES &&
    validateLaTeXTemplateSource(source) === null &&
    typeof uploadedAt === "string" &&
    !Number.isNaN(Date.parse(uploadedAt))
  );
};

const isValidLibrary = (
  value: unknown,
): value is LaTeXTemplateLibrary => {
  if (!isRecord(value)) {
    return false;
  }

  const { customTemplates, defaultTemplateId } = value;
  if (
    !Array.isArray(customTemplates) ||
    customTemplates.length > MAX_CUSTOM_LATEX_TEMPLATES ||
    !customTemplates.every(isUploadedTemplate) ||
    typeof defaultTemplateId !== "string"
  ) {
    return false;
  }

  const customTemplateIds = customTemplates.map(template => template.id);
  if (new Set(customTemplateIds).size !== customTemplateIds.length) {
    return false;
  }

  return (
    builtInTemplateIds.has(defaultTemplateId) ||
    customTemplateIds.includes(defaultTemplateId)
  );
};

export const loadLaTeXTemplateLibrary =
  (): LaTeXTemplateLibraryLoadResult => {
    try {
      const savedLibrary = window.localStorage.getItem(storageKey);
      if (savedLibrary === null) {
        return {
          errorMessage: null,
          library: createDefaultLaTeXTemplateLibrary(),
        };
      }

      const parsedLibrary: unknown = JSON.parse(savedLibrary);
      if (!isValidLibrary(parsedLibrary)) {
        return {
          errorMessage:
            "Saved templates could not be read. Choose a default or upload a template to replace the saved library.",
          library: createDefaultLaTeXTemplateLibrary(),
        };
      }

      return { errorMessage: null, library: parsedLibrary };
    } catch (error) {
      if (error instanceof DOMException) {
        return {
          errorMessage:
            "The browser could not access saved templates. Check your storage settings before making changes.",
          library: createDefaultLaTeXTemplateLibrary(),
        };
      }
      if (error instanceof SyntaxError) {
        return {
          errorMessage:
            "Saved templates are unreadable. Choose a default or upload a template to replace the saved library.",
          library: createDefaultLaTeXTemplateLibrary(),
        };
      }
      throw error;
    }
  };

export const saveLaTeXTemplateLibrary = (
  library: LaTeXTemplateLibrary,
): string | null => {
  if (!isValidLibrary(library)) {
    return "The template library is invalid and could not be saved.";
  }

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(library));
    return null;
  } catch (error) {
    if (error instanceof DOMException) {
      return "The browser could not save your templates. Check available storage and try again.";
    }
    throw error;
  }
};
