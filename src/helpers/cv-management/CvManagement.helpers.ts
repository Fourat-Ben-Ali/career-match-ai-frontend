import type { CvManagementFormFields } from "../../types/form/cv-management/CvManagementFormFields.type";

export const MAX_CV_SIZE_BYTES = 10 * 1024 * 1024;

export const EMPTY_CV_FORM_VALUES: CvManagementFormFields = {
  email: "",
  fullName: "",
  headline: "",
  location: "",
  phone: "",
  skills: "",
};

export const MOCK_CV_EXTRACTION: CvManagementFormFields = {
  email: "alex.morgan@example.com",
  fullName: "Alex Morgan",
  headline: "Product designer",
  location: "Toronto, Canada",
  phone: "+1 555 010 2048",
  skills: "UX research, prototyping, accessibility",
};

export const validatePdfFile = async (file: File): Promise<string | null> => {
  if (file.size > MAX_CV_SIZE_BYTES) {
    return "This file is larger than the 10 MB limit. Choose a smaller PDF.";
  }

  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return "Choose a PDF file with a .pdf extension.";
  }

  try {
    const signature = await file.slice(0, 5).text();
    return signature === "%PDF-"
      ? null
      : "This file does not appear to be a valid PDF. Choose another file.";
  } catch {
    return "The selected file could not be checked. Try choosing it again.";
  }
};

export const formatCvFileSize = (size: number): string =>
  size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;
