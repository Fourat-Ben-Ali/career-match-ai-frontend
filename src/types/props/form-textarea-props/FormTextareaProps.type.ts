import type { InputTextareaProps } from "primereact/inputtextarea";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormTextareaProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<InputTextareaProps, "name" | "value" | "onChange"> & {
      value?: string;
    };
