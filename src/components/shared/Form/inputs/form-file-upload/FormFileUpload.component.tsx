import { FileUpload } from "primereact/fileupload";
import { classNames } from "primereact/utils";
import { useMemo, useRef, useState } from "react";
import type { FieldValues } from "react-hook-form";
import type { FormFileUploadProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";
import classes from "./FormFileUpload.component.module.css";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error(`Unable to read ${file.name} as a data URL.`));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error(`Unable to read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

const FormFileUpload = <TFormValues extends FieldValues>({
  accept,
  className,
  disabled,
  errors,
  getPreviewUrl,
  label,
  maxFileSize,
  multiple,
  name,
  setOriginalFilesNames,
  setValue,
  value,
  ...props
}: FormFileUploadProps<TFormValues>) => {
  const uploaderRef = useRef<FileUpload>(null);
  const [previewValue, setPreviewValue] = useSyncedFormValue(value, undefined);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string>();
  const hasError = Boolean(getFormFieldError(errors, name));
  const isImageUpload = accept.split(",").some(type => type.trim().startsWith("image/"));
  const previewValues = useMemo(
    () => (Array.isArray(previewValue) ? previewValue : previewValue ? [previewValue] : []),
    [previewValue],
  );

  const handleUpload = async (event: { files: File[] }) => {
    const files = event.files;
    if (!files.length) return;

    const totalSize = files.reduce((total, file) => total + file.size, 0);
    if (maxFileSize && totalSize > maxFileSize) {
      setUploadError(`Selected files exceed the ${Math.ceil(maxFileSize / 1000000)} MB limit.`);
      return;
    }

    setUploadError(undefined);
    let contents: string[];
    try {
      contents = await Promise.all(files.map(readFileAsDataUrl));
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Unable to read the selected file.",
      );
      return;
    }

    const names = files.map(file => file.name);
    const nextValue = multiple ? contents : contents[0];
    const nextNames = multiple ? names : names[0];

    setPreviewValue(nextValue);
    setFileNames(names);
    setOriginalFilesNames?.(nextNames);
    updateFormField(setValue, name, nextValue);
    uploaderRef.current?.clear();
  };

  return (
    <div className={classNames(formFieldClassNames(className), classes.root)}>
      {label && <label htmlFor={name}>{label}</label>}
      <div className={classes.field}>
        <FileUpload
          {...props}
          ref={uploaderRef}
          name={name}
          data-testid={`file-upload_${name}`}
          className={classNames(classes.uploader, { "p-invalid": hasError })}
          aria-invalid={hasError}
          accept={accept}
          mode="basic"
          multiple={multiple}
          customUpload
          auto
          disabled={disabled}
          uploadHandler={handleUpload}
        />
        <div className={classNames(classes.overlay, { [classes.empty]: previewValues.length === 0 })}>
          <i className="pi pi-cloud-upload" aria-hidden="true" />
          <span>{props.chooseLabel ?? "Choose file"}</span>
        </div>
        <div className={classes.preview}>
          {isImageUpload
            ? previewValues.map((src, index) => (
                <img
                  key={`${src}_${index}`}
                  alt={fileNames[index] ?? "Uploaded file preview"}
                  src={
                    src.startsWith("data:")
                      ? src
                      : getPreviewUrl?.(src) ?? src
                  }
                />
              ))
            : fileNames.map(fileName => <span key={fileName}>{fileName}</span>)}
        </div>
      </div>
      {uploadError && <small className="p-error">{uploadError}</small>}
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormFileUpload;
