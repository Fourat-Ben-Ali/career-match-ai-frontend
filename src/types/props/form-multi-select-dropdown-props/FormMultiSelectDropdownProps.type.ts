import type { MultiSelectProps } from "primereact/multiselect";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormMultiSelectDropdownProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<MultiSelectProps, "name" | "value" | "options" | "onChange"> & {
      options: NonNullable<MultiSelectProps["options"]>;
      value?: unknown[];
      optionLabel?: string;
      optionValue?: string;
      selectedCountLabel?: string;
    };
