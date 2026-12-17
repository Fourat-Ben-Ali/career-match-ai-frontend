import { api } from "helpers/api";
type SavedCv = {
  id: string;
  fileName: string;
  fileSize: number;
  corrections:
    (Omit<CvManagementFormFields, "skills"> & { skills: string[] }) | null;
};
import { useEffect, useRef, useState, type ReactElement } from "react";
import { CvReview } from "./CvReview";
import { SharedButton } from "components/shared";
import {
  formatCvFileSize,
  MAX_CV_SIZE_BYTES,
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
  const objectUrlRef = useRef<string | null>(null);
  const validationIdRef = useRef(0);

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

      setUploadError(null);
    } catch (e) {
      setUploadError(String(e));
    }
  };
  useEffect(() => {
    let live = true;
    api<SavedCv[]>("cvs")
      .then(list => {
        if (live)
          setDocuments(prev => [
            ...prev,
            ...list.filter(item => !prev.some(d => d.id === item.id)),
          ]);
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

      const objectUrl = URL.createObjectURL(file);
      if (validationId !== validationIdRef.current) {
        URL.revokeObjectURL(objectUrl);
        return;
      }

      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = objectUrl;
      setCurrent(saved.id);
      setCvDocument({ name: file.name, objectUrl, size: file.size });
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
        PDFs are uploaded to your account. Text extraction runs locally. You
        choose which fields to import.
      </p>
      {documents.map(doc => (
        <button
          type="button"
          disabled={uploadState === "validating"}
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
            {cvDocument ? "Add another CV" : "Choose a PDF CV"}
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
          disabled={uploadState === "validating"}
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
                {formatCvFileSize(cvDocument.size)} · Saved in your account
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
                disabled={uploadState === "validating"}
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

      {cvDocument && current && (
        <CvReview
          key={current}
          id={current}
          corrections={
            documents.find(doc => doc.id === current)?.corrections ?? null
          }
          onSave={corrections =>
            setDocuments(prev =>
              prev.map(d => (d.id === current ? { ...d, corrections } : d)),
            )
          }
        />
      )}
    </section>
  );
};
