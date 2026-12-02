import type { SelectItemOptionsType } from "primereact/selectitem";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormMultiSelectCheckboxProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> & {
    options: SelectItemOptionsType;
    value?: unknown[];
    disabled?: boolean;
  };
