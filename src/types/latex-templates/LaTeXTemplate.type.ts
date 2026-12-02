export type LaTeXTemplate = {
  description: string;
  id: string;
  name: string;
  origin: "built-in" | "uploaded";
  source: string;
  uploadedAt: string | null;
};

export type LaTeXTemplateLibrary = {
  customTemplates: LaTeXTemplate[];
  defaultTemplateId: string;
};
