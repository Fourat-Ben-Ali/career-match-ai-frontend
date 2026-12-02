import type { FileUploadProps } from "primereact/fileupload";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormFileUploadProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<
      FileUploadProps,
      "name" | "value" | "uploadHandler" | "customUpload" | "auto"
    > & {
      accept: string;
      value?: string | string[];
      multiple?: boolean;
      maxFileSize?: number;
      setOriginalFilesNames?: (names: string | string[]) => void;
      getPreviewUrl?: (value: string) => string;
    };
