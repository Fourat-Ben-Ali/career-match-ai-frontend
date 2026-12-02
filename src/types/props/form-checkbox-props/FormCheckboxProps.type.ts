import type { CheckboxProps } from "primereact/checkbox";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormCheckBoxProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<CheckboxProps, "name" | "value" | "checked" | "onChange"> & {
      checked?: boolean;
      value?: boolean;
      onChangeValue?: (name: FormFieldProps<TFormValues>["name"], value: boolean) => void;
    };
