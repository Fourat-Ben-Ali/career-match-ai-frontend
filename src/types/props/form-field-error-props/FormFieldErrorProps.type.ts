import type { FieldErrors, FieldPath, FieldValues } from "react-hook-form";

export type FormFieldErrorProps<TFormValues extends FieldValues> = {
  errors: FieldErrors<TFormValues>;
  name: FieldPath<TFormValues>;
};
