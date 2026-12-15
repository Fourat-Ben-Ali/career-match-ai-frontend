import { api } from "helpers/api";
type SavedCv = {
  id: string;
  fileName: string;
  fileSize: number;
  corrections:
    (Omit<CvManagementFormFields, "skills"> & { skills: string[] }) | null;
};
import { useEffect, useRef, useState, type ReactElement } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { FormInputText, SharedButton } from "components/shared";
import {
  EMPTY_CV_FORM_VALUES,
  formatCvFileSize,
  MAX_CV_SIZE_BYTES,
  MOCK_CV_EXTRACTION,
  validatePdfFile,
} from "helpers/cv-management/CvManagement.helpers";
import type { CvDocument } from "types/cv-management/CvDocument.type";
import type { CvManagementFormFields } from "types/form/cv-management/CvManagementFormFields.type";
import styles from "./CvManagement.component.module.css";

export const CvManagement = (): ReactElement => {
  const [documents, setDocuments] = useState<SavedCv[]>([]);
  const [current, setCurrent] = useState("");
  const [cvDocument, setCvDocument] = useState<CvDocument | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "validating">("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [wasSaved, setWasSaved] = useState(false);
  const objectUrlRef = useRef<string | null>(null);
  const validationIdRef = useRef(0);
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
  } = useForm<CvManagementFormFields>({
    defaultValues: EMPTY_CV_FORM_VALUES,
    mode: "onChange",
  });
  const formValues = useWatch({ control });

  useEffect(
    () => () => {
      validationIdRef.current += 1;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    },
    [],
  );

  const openDocument = async (doc: SavedCv) => {
    const revision = ++validationIdRef.current;
    try {
      const blob = await api<Blob>("cvs/" + doc.id + "/file");
      if (revision !== validationIdRef.current) return;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const objectUrl = URL.createObjectURL(blob);
      objectUrlRef.current = objectUrl;
      setCurrent(doc.id);
      setCvDocument({ name: doc.fileName, size: doc.fileSize, objectUrl });
      reset(
        doc.corrections
          ? { ...doc.corrections, skills: doc.corrections.skills.join(", ") }
          : MOCK_CV_EXTRACTION,
      );
      setWasSaved(false);
      setUploadError(null);
    } catch (e) {
      setUploadError(String(e));
    }
  };
  useEffect(() => {
    let live = true;
    api<SavedCv[]>("cvs")
      .then(list => {
        if (live) setDocuments(list);
      })
      .catch(e => setUploadError(String(e)));
    return () => {
      live = false;
    };
  }, []);
  const handleFileSelection = async (file: File): Promise<void> => {
    const validationId = ++validationIdRef.current;
    setUploadState("validating");
    setUploadError(null);
    setWasSaved(false);

    const validationError = await validatePdfFile(file);
    if (validationId !== validationIdRef.current) return;

    if (validationError) {
      setUploadError(validationError);
      setUploadState("idle");
      return;
    }

    try {
      const data = new FormData();
      data.append("file", file);
      const saved = await api<SavedCv>("cvs", "POST", data);
      setDocuments(previous => [saved, ...previous]);
      setCurrent(saved.id);
      const objectUrl = URL.createObjectURL(file);
      if (validationId !== validationIdRef.current) {
        URL.revokeObjectURL(objectUrl);
        return;
      }

      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = objectUrl;
      setCvDocument({ name: file.name, objectUrl, size: file.size });
      reset(MOCK_CV_EXTRACTION);
      setUploadState("idle");
    } catch (e) {
      setUploadError(String(e));
      setUploadState("idle");
    }
  };

  const handleRemoveCv = async () => {
    if (!confirm("Delete this saved CV?")) return;
    try {
      await api("cvs/" + current, "DELETE");
      setDocuments(previous => previous.filter(d => d.id !== current));
      setCurrent("");
    } catch (e) {
      setUploadError(String(e));
      return;
    }
    validationIdRef.current += 1;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setCvDocument(null);
    setUploadError(null);
    setUploadState("idle");
    setWasSaved(false);
    reset(EMPTY_CV_FORM_VALUES);
  };

  const handleSaveCorrections: SubmitHandler<
    CvManagementFormFields
  > = async values => {
    try {
      const saved = await api<SavedCv>("cvs/" + current, "PATCH", {
        ...values,
        skills: values.skills
          .split(",")
          .map(s => s.trim())
          .filter(Boolean),
      });
      setDocuments(previous =>
        previous.map(d => (d.id === current ? saved : d)),
      );
    } catch (e) {
      setUploadError(String(e));
      return;
    }
    setWasSaved(true);
  };

  return (
    <section aria-labelledby="cv-management-heading" className={styles.card}>
      <header className={styles.sectionHeader}>
        <div>
          <h2 id="cv-management-heading">Your current CV</h2>
          <p>
            Choose a PDF to preview it in this browser. You can replace or
            remove it at any time.
          </p>
        </div>
        <span aria-hidden="true" className={styles.documentIcon}>
          <i className="pi pi-file-pdf" />
        </span>
      </header>

      <p className={styles.localNotice} id="cv-upload-help">
        PDFs are uploaded to your account. Extraction uses sample data.
      </p>
      {documents.map(doc => (
        <button
          type="button"
          key={doc.id}
          onClick={() => void openDocument(doc)}
        >
          {doc.fileName}
        </button>
      ))}

      <div className={styles.uploadArea}>
        <label className={styles.uploadLabel} htmlFor="cv-file">
          <span aria-hidden="true" className={styles.uploadIcon}>
            <i className="pi pi-cloud-upload" />
          </span>
          <span className={styles.uploadTitle}>
            {cvDocument ? "Replace your CV" : "Choose a PDF CV"}
          </span>
          <span className={styles.uploadHint}>
            PDF only · up to {Math.round(MAX_CV_SIZE_BYTES / (1024 * 1024))} MB
          </span>
        </label>
        <input
          accept=".pdf,application/pdf"
          aria-describedby={
            uploadError ? "cv-upload-help cv-upload-error" : "cv-upload-help"
          }
          aria-invalid={Boolean(uploadError)}
          className={styles.fileInput}
          id="cv-file"
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void handleFileSelection(file);
          }}
          type="file"
        />
      </div>

      {uploadState === "validating" && (
        <div aria-live="polite" className={styles.progress} role="status">
          <span>Checking the PDF and preparing a local preview…</span>
          <progress aria-label="Preparing PDF preview locally" />
        </div>
      )}
      {uploadError && (
        <p className={styles.error} id="cv-upload-error" role="alert">
          {uploadError}
        </p>
      )}

      {cvDocument && (
        <div className={styles.documentPanel}>
          <div className={styles.documentDetails}>
            <span aria-hidden="true" className={styles.pdfIcon}>
              <i className="pi pi-file-pdf" />
            </span>
            <div className={styles.fileCopy}>
              <p className={styles.fileName}>{cvDocument.name}</p>
              <p className={styles.fileMeta}>
                {formatCvFileSize(cvDocument.size)} · Available in this tab
              </p>
            </div>
            <div className={styles.documentActions}>
              <a
                className={styles.openLink}
                href={cvDocument.objectUrl}
                rel="noreferrer"
                target="_blank"
              >
                Open PDF
              </a>
              <SharedButton
                aria-label={`Remove ${cvDocument.name}`}
                appearance="text"
                icon="pi pi-trash"
                label="Remove"
                onClick={handleRemoveCv}
              />
            </div>
          </div>
          <div className={styles.previewFrame}>
            <iframe
              src={cvDocument.objectUrl}
              title={`PDF preview of ${cvDocument.name}`}
            />
          </div>
        </div>
      )}

      {cvDocument && (
        <section
          aria-labelledby="mock-extraction-heading"
          className={styles.extraction}
        >
          <div className={styles.extractionHeader}>
            <div>
              <h3 id="mock-extraction-heading">Sample extraction (demo)</h3>
              <p>
                These are example values only—not information extracted from
                your PDF. Edit them to correct the demo data.
              </p>
            </div>
            <span className={styles.demoBadge}>Mock data</span>
          </div>

          <form
            className={styles.correctionForm}
            noValidate
            onChange={() => setWasSaved(false)}
            onSubmit={handleSubmit(handleSaveCorrections)}
          >
            <div className={styles.fieldGrid}>
              <FormInputText<CvManagementFormFields>
                autoComplete="name"
                errors={errors}
                label="Full name"
                maxLength={160}
                name="fullName"
                setValue={setValue}
                value={formValues.fullName}
              />
              <FormInputText<CvManagementFormFields>
                autoComplete="email"
                errors={errors}
                label="Email address"
                maxLength={254}
                name="email"
                setValue={setValue}
                type="email"
                value={formValues.email}
              />
              <FormInputText<CvManagementFormFields>
                autoComplete="tel"
                errors={errors}
                label="Phone number"
                maxLength={60}
                name="phone"
                setValue={setValue}
                type="tel"
                value={formValues.phone}
              />
              <FormInputText<CvManagementFormFields>
                errors={errors}
                label="Professional headline"
                maxLength={180}
                name="headline"
                setValue={setValue}
                value={formValues.headline}
              />
              <FormInputText<CvManagementFormFields>
                autoComplete="address-level2"
                errors={errors}
                label="Location"
                maxLength={160}
                name="location"
                setValue={setValue}
                value={formValues.location}
              />
              <FormInputText<CvManagementFormFields>
                errors={errors}
                label="Skills (comma-separated)"
                maxLength={500}
                name="skills"
                setValue={setValue}
                value={formValues.skills}
              />
            </div>
            <div className={styles.formFooter}>
              {wasSaved && (
                <p className={styles.savedMessage} role="status">
                  Corrections saved.
                </p>
              )}
              <SharedButton
                disabled={!cvDocument}
                icon="pi pi-check"
                label="Apply corrections"
                type="submit"
              />
            </div>
          </form>
        </section>
      )}
    </section>
  );
};
