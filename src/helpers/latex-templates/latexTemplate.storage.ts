import { api, cache, records } from "helpers/api";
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

const storageKey = "latex-template-library";
const builtInTemplateIds = new Set(
  builtInLaTeXTemplates.map(template => template.id),
);

export type LaTeXTemplateLibraryLoadResult = {
  errorMessage: string | null;
  library: LaTeXTemplateLibrary;
};

export const createDefaultLaTeXTemplateLibrary = (): LaTeXTemplateLibrary => ({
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
    id.length > 0 &&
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

const isValidLibrary = (value: unknown): value is LaTeXTemplateLibrary => {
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

export const loadLaTeXTemplateLibrary = (): LaTeXTemplateLibraryLoadResult => {
  try {
    const savedLibrary = records.get(storageKey) ?? null;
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

export const saveLaTeXTemplateLibrary = async (
  library: LaTeXTemplateLibrary,
): Promise<string | null> => {
  if (!isValidLibrary(library)) {
    return "The template library is invalid and could not be saved.";
  }

  try {
    const old = loadLaTeXTemplateLibrary().library;
    for (const t of old.customTemplates)
      if (!library.customTemplates.some(item => item.id === t.id))
        await api("templates/" + t.id, "DELETE");
    for (const t of library.customTemplates)
      if (!old.customTemplates.some(item => item.id === t.id)) {
        const uploaded = await api<LaTeXTemplate>("templates", "POST", {
          name: t.name,
          source: t.source,
        });
        Object.assign(t, uploaded);
      }
    for (const item of library.customTemplates) {
      const previous = old.customTemplates.find(t => t.id === item.id);
      if (
        previous &&
        (item.name !== previous.name || item.source !== previous.source)
      )
        await api("templates/" + item.id, "PUT", {
          name: item.name,
          source: item.source,
        });
    }
    if (old.defaultTemplateId !== library.defaultTemplateId)
      await api("templates/default", "PUT", {
        templateId: library.defaultTemplateId,
      });
    cache(storageKey, library);
    return null;
  } catch (e) {
    return String(e);
  }
};
