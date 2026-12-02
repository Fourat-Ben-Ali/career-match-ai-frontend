import type { AutoCompleteProps } from "primereact/autocomplete";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormAutoCompleteProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<
      AutoCompleteProps,
      "name" | "value" | "suggestions" | "completeMethod" | "onChange"
    > & {
      value?: string;
      suggestions?: string[];
      isLoading?: boolean;
      completeMethod?: AutoCompleteProps["completeMethod"];
    };
