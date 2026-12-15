import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactElement,
} from "react";
import { FeedbackState, SharedButton } from "components/shared";
import {
  formatTemplateFileSize,
  getLaTeXTemplateName,
  MAX_CUSTOM_LATEX_TEMPLATES,
  MAX_LATEX_TEMPLATE_SIZE_BYTES,
  validateLaTeXTemplateFile,
  validateLaTeXTemplateSource,
} from "helpers/latex-templates/latexTemplate.helpers";
import { builtInLaTeXTemplates } from "helpers/latex-templates/latexTemplateData";
import {
  loadLaTeXTemplateLibrary,
  saveLaTeXTemplateLibrary,
} from "helpers/latex-templates/latexTemplate.storage";
import type {
  LaTeXTemplate,
  LaTeXTemplateLibrary,
} from "types/latex-templates/LaTeXTemplate.type";
import styles from "./LaTeXTemplateManager.component.module.css";

const formatUploadedDate = (uploadedAt: string): string =>
  new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(uploadedAt));

export const LaTeXTemplateManager = (): ReactElement => {
  const [library, setLibrary] = useState<LaTeXTemplateLibrary | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "reading">("idle");
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [previewTemplateId, setPreviewTemplateId] = useState<string | null>(
    null,
  );
  const [pendingRemovalId, setPendingRemovalId] = useState<string | null>(null);
  const uploadRequestIdRef = useRef(0);

  useEffect(() => {
    let isMounted = true;
    const loadingFrame = window.requestAnimationFrame(() => {
      try {
        const result = loadLaTeXTemplateLibrary();
        if (!isMounted) {
          return;
        }
        setLibrary(result.library);
        setLibraryError(result.errorMessage);
        setPreviewTemplateId(result.library.defaultTemplateId);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        setLibraryError(
          error instanceof Error
            ? `Templates could not be initialized: ${error.message}`
            : "Templates could not be initialized because of an unexpected error.",
        );
        setLibrary({
          customTemplates: [],
          defaultTemplateId: builtInLaTeXTemplates[0].id,
        });
        setPreviewTemplateId(builtInLaTeXTemplates[0].id);
      }
    });

    return () => {
      isMounted = false;
      uploadRequestIdRef.current += 1;
      window.cancelAnimationFrame(loadingFrame);
    };
  }, []);

  const persistLibrary = async (
    nextLibrary: LaTeXTemplateLibrary,
    successMessage: string,
  ): Promise<boolean> => {
    try {
      const errorMessage = await saveLaTeXTemplateLibrary(nextLibrary);
      if (errorMessage) {
        setLibraryError(errorMessage);
        setActionMessage(null);
        return false;
      }
      setLibrary(nextLibrary);
      setLibraryError(null);
      setActionMessage(successMessage);
      return true;
    } catch (error) {
      setLibraryError(
        error instanceof Error
          ? `Templates could not be saved: ${error.message}`
          : "Templates could not be saved because of an unexpected error.",
      );
      setActionMessage(null);
      return false;
    }
  };

  const handleFileSelection = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !library) {
      return;
    }

    setUploadError(null);
    setActionMessage(null);
    const fileError = validateLaTeXTemplateFile(file);
    if (fileError) {
      setUploadError(fileError);
      return;
    }
    if (library.customTemplates.length >= MAX_CUSTOM_LATEX_TEMPLATES) {
      setUploadError(
        `You can keep up to ${MAX_CUSTOM_LATEX_TEMPLATES} personal templates in your account.`,
      );
      return;
    }

    const name = getLaTeXTemplateName(file.name);
    if (!name) {
      setUploadError(
        "The template file needs a name before the .tex extension.",
      );
      return;
    }

    const requestId = ++uploadRequestIdRef.current;
    setUploadState("reading");
    try {
      const source = await file.text();
      if (requestId !== uploadRequestIdRef.current) {
        return;
      }
      const sourceError = validateLaTeXTemplateSource(source);
      if (sourceError) {
        setUploadError(sourceError);
        setUploadState("idle");
        return;
      }

      const template: LaTeXTemplate = {
        description: "Personal source uploaded and stored in your account.",
        id: `upload-${window.crypto.randomUUID()}`,
        name,
        origin: "uploaded",
        source,
        uploadedAt: new Date().toISOString(),
      };
      const nextLibrary: LaTeXTemplateLibrary = {
        ...library,
        customTemplates: [...library.customTemplates, template],
      };
      if (
        await persistLibrary(nextLibrary, `${name} was added to your library.`)
      ) {
        setPreviewTemplateId(template.id);
        setPendingRemovalId(null);
      }
      setUploadState("idle");
    } catch (error) {
      if (requestId !== uploadRequestIdRef.current) {
        return;
      }
      setUploadError(
        error instanceof Error
          ? `The selected template could not be read: ${error.message}`
          : "The selected template could not be read because of an unexpected error.",
      );
      setUploadState("idle");
    }
  };

  const setDefaultTemplate = async (template: LaTeXTemplate): Promise<void> => {
    if (!library || library.defaultTemplateId === template.id) {
      return;
    }
    const nextLibrary = { ...library, defaultTemplateId: template.id };
    if (
      await persistLibrary(
        nextLibrary,
        `${template.name} is now your default template.`,
      )
    ) {
      setPreviewTemplateId(template.id);
    }
  };

  const removeTemplate = async (template: LaTeXTemplate): Promise<void> => {
    if (!library || template.origin !== "uploaded") {
      return;
    }
    const fallbackDefaultId =
      library.defaultTemplateId === template.id
        ? builtInLaTeXTemplates[0].id
        : library.defaultTemplateId;
    const nextLibrary: LaTeXTemplateLibrary = {
      customTemplates: library.customTemplates.filter(
        item => item.id !== template.id,
      ),
      defaultTemplateId: fallbackDefaultId,
    };
    if (
      await persistLibrary(
        nextLibrary,
        `${template.name} was removed from your account.`,
      )
    ) {
      if (previewTemplateId === template.id) {
        setPreviewTemplateId(fallbackDefaultId);
      }
      setPendingRemovalId(null);
    }
  };

  if (!library) {
    return (
      <FeedbackState
        message="Loading built-in templates and saved personal templates from your account."
        status="loading"
        title="Loading templates"
      />
    );
  }

  const templates = [...builtInLaTeXTemplates, ...library.customTemplates];
  const defaultTemplate = templates.find(
    template => template.id === library.defaultTemplateId,
  );
  const previewTemplate =
    templates.find(template => template.id === previewTemplateId) ??
    defaultTemplate ??
    builtInLaTeXTemplates[0];

  return (
    <div className={styles.manager}>
      <aside className={styles.localNotice}>
        <i aria-hidden="true" className="pi pi-lock" />
        <p>
          Personal templates are stored only in your account. Source files are
          shown as text and are never compiled or executed here.
        </p>
      </aside>

      {libraryError && (
        <FeedbackState
          message={libraryError}
          status="error"
          title="Template library needs attention"
        />
      )}
      {actionMessage && (
        <p aria-live="polite" className={styles.actionMessage} role="status">
          <i aria-hidden="true" className="pi pi-check-circle" />
          {actionMessage}
        </p>
      )}

      <section
        aria-labelledby="upload-template-heading"
        className={styles.uploadPanel}
      >
        <div>
          <p className={styles.eyebrow}>Make it yours</p>
          <h2 id="upload-template-heading">Add a personal template</h2>
          <p className={styles.sectionDescription} id="template-upload-help">
            Upload a standalone .tex source file up to{" "}
            {formatTemplateFileSize(MAX_LATEX_TEMPLATE_SIZE_BYTES)}. A basic
            document structure is checked before it is saved.
          </p>
        </div>
        <label className={styles.uploadButton}>
          <i aria-hidden="true" className="pi pi-upload" />
          <span>
            {uploadState === "reading"
              ? "Reading template..."
              : "Choose .tex file"}
          </span>
          <input
            accept=".tex,text/plain"
            aria-describedby={
              uploadError
                ? "template-upload-help template-upload-error"
                : "template-upload-help"
            }
            aria-invalid={Boolean(uploadError)}
            className={styles.fileInput}
            disabled={uploadState === "reading"}
            onChange={event => void handleFileSelection(event)}
            type="file"
          />
        </label>
      </section>

      {uploadState === "reading" && (
        <p aria-live="polite" className={styles.uploadStatus} role="status">
          Checking and saving the selected source file...
        </p>
      )}
      {uploadError && (
        <p
          className={styles.errorMessage}
          id="template-upload-error"
          role="alert"
        >
          {uploadError}
        </p>
      )}

      <section
        aria-labelledby="template-library-heading"
        className={styles.librarySection}
      >
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>Your collection</p>
            <h2 id="template-library-heading">Template library</h2>
          </div>
          <span className={styles.templateCount}>
            {templates.length}{" "}
            {templates.length === 1 ? "template" : "templates"}
          </span>
        </div>

        <div className={styles.templateGrid}>
          {templates.map(template => {
            const isDefault = template.id === library.defaultTemplateId;
            const isPreviewed = template.id === previewTemplate.id;
            const isPendingRemoval = template.id === pendingRemovalId;

            return (
              <article
                className={`${styles.templateCard} ${
                  isDefault ? styles.defaultCard : ""
                }`}
                key={template.id}
              >
                <div className={styles.templateCardTop}>
                  <span aria-hidden="true" className={styles.templateIcon}>
                    <i className="pi pi-file-edit" />
                  </span>
                  {isDefault ? (
                    <span className={styles.defaultBadge}>
                      <i aria-hidden="true" className="pi pi-check" />
                      Default
                    </span>
                  ) : (
                    <span className={styles.originBadge}>
                      {template.origin === "built-in" ? "Included" : "Personal"}
                    </span>
                  )}
                </div>
                <h3>{template.name}</h3>
                <p className={styles.templateDescription}>
                  {template.description}
                </p>
                <p className={styles.templateMeta}>
                  {template.origin === "uploaded" && template.uploadedAt
                    ? `Added ${formatUploadedDate(template.uploadedAt)} · ${formatTemplateFileSize(
                        new Blob([template.source]).size,
                      )}`
                    : `${template.source.split("\n").length} source lines`}
                </p>

                <div className={styles.templateActions}>
                  <SharedButton
                    appearance="secondary"
                    aria-pressed={isPreviewed}
                    icon={isPreviewed ? "pi pi-eye" : "pi pi-search"}
                    label={isPreviewed ? "Previewing" : "Preview"}
                    onClick={() => {
                      setPreviewTemplateId(template.id);
                      setActionMessage(null);
                    }}
                  />
                  <SharedButton
                    appearance={isDefault ? "text" : "primary"}
                    disabled={isDefault}
                    icon={isDefault ? "pi pi-check" : "pi pi-star"}
                    label={isDefault ? "Current default" : "Set as default"}
                    onClick={() => setDefaultTemplate(template)}
                  />
                  {template.origin === "uploaded" &&
                    (isPendingRemoval ? (
                      <div className={styles.removeConfirmation}>
                        <p>Remove this personal template from your account?</p>
                        <div>
                          <SharedButton
                            appearance="text"
                            label="Keep template"
                            onClick={() => setPendingRemovalId(null)}
                          />
                          <SharedButton
                            appearance="secondary"
                            icon="pi pi-trash"
                            label="Confirm removal"
                            onClick={() => removeTemplate(template)}
                          />
                        </div>
                      </div>
                    ) : (
                      <SharedButton
                        appearance="text"
                        aria-label={`Remove ${template.name}`}
                        icon="pi pi-trash"
                        label="Remove"
                        onClick={() => setPendingRemovalId(template.id)}
                      />
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="template-preview-heading"
        className={styles.previewPanel}
      >
        <div className={styles.previewHeader}>
          <div>
            <p className={styles.eyebrow}>Source preview</p>
            <h2 id="template-preview-heading">{previewTemplate.name}</h2>
          </div>
          <span className={styles.sourceOnlyBadge}>
            <i aria-hidden="true" className="pi pi-code" />
            Source only
          </span>
        </div>
        <p className={styles.previewDescription}>
          This safe text preview does not compile LaTeX or generate a PDF.
        </p>
        {previewTemplate.origin === "uploaded" && (
          <details key={previewTemplate.id}>
            <summary>Edit personal template</summary>
            <form
              onSubmit={async e => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const name = String(data.get("name")).trim(),
                  source = String(data.get("source"));
                const error = validateLaTeXTemplateSource(source);
                if (!name || error) {
                  setLibraryError(error || "Name required");
                  return;
                }
                await persistLibrary(
                  {
                    ...library,
                    customTemplates: library.customTemplates.map(t =>
                      t.id === previewTemplate.id ? { ...t, name, source } : t,
                    ),
                  },
                  "Template updated",
                );
              }}
            >
              <label>
                Name
                <input
                  name="name"
                  required
                  maxLength={80}
                  defaultValue={previewTemplate.name}
                />
              </label>
              <label>
                Source
                <textarea
                  style={{ width: "100%" }}
                  rows={14}
                  name="source"
                  required
                  defaultValue={previewTemplate.source}
                />
              </label>
              <SharedButton label="Save template" type="submit" />
            </form>
          </details>
        )}
        <pre className={styles.sourcePreview}>
          <code>{previewTemplate.source}</code>
        </pre>
      </section>
    </div>
  );
};
