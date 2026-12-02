import type { InputTextProps } from "primereact/inputtext";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormInputProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<InputTextProps, "name" | "value" | "onChange"> & {
      type?: string;
      value?: string | number;
    };
