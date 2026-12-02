import type {
  FieldErrors,
  FieldPath,
  FieldValues,
  UseFormSetValue,
} from "react-hook-form";

export type FormFieldProps<TFormValues extends FieldValues> = {
  className?: string;
  errors: FieldErrors<TFormValues>;
  label?: string;
  name: FieldPath<TFormValues>;
  setValue: UseFormSetValue<TFormValues>;
  isRequired?: boolean;
};
