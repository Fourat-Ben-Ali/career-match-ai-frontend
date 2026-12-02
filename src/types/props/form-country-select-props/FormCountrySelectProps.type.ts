import type { DropdownProps } from "primereact/dropdown";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type CountrySelectOption = {
  label: string;
  value: string;
};

export type FormCountrySelectProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<DropdownProps, "name" | "value" | "options" | "onChange"> & {
      options: CountrySelectOption[];
      value?: string;
      locale?: string;
      placeholder?: string;
    };
