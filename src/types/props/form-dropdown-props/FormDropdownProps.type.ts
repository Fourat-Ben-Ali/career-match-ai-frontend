import type { DropdownProps } from "primereact/dropdown";
import type { SelectItemOptionsType } from "primereact/selectitem";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormDropdownProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<DropdownProps, "name" | "value" | "options" | "onChange"> & {
      options: SelectItemOptionsType;
      defaultValue?: unknown;
      value?: unknown;
      optionLabel?: string;
      withFilter?: boolean;
    };
