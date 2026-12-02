export const MAX_LATEX_TEMPLATE_SIZE_BYTES = 256 * 1024;
export const MAX_CUSTOM_LATEX_TEMPLATES = 10;

export const validateLaTeXTemplateFile = (file: File): string | null => {
  if (!file.name.toLowerCase().endsWith(".tex")) {
    return "Choose a LaTeX source file with a .tex extension.";
  }
  if (file.size === 0) {
    return "The selected template file is empty.";
  }
  if (file.size > MAX_LATEX_TEMPLATE_SIZE_BYTES) {
    return `Templates must be no larger than ${Math.floor(
      MAX_LATEX_TEMPLATE_SIZE_BYTES / 1024,
    )} KB.`;
  }
  return null;
};

export const validateLaTeXTemplateSource = (source: string): string | null => {
  if (!source.trim()) {
    return "The selected template file is empty.";
  }
  if (!/\\documentclass(?:\[[^\]]*\])?\s*\{[^}]+\}/i.test(source)) {
    return "Add a \\documentclass declaration to make this a standalone template.";
  }
  if (!/\\begin\s*\{\s*document\s*\}/i.test(source)) {
    return "Add \\begin{document} to the template.";
  }
  if (!/\\end\s*\{\s*document\s*\}/i.test(source)) {
    return "Add \\end{document} to close the template.";
  }
  return null;
};

export const getLaTeXTemplateName = (fileName: string): string =>
  fileName.replace(/\.tex$/i, "").trim().slice(0, 80);

export const formatTemplateFileSize = (size: number): string =>
  size < 1024
    ? `${Math.max(1, size)} bytes`
    : `${(size / 1024).toFixed(0)} KB`;
