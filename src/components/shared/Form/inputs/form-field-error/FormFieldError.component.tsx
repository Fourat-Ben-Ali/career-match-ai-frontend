import type { ReactElement } from "react";
import type { FieldValues } from "react-hook-form";
import { getFormFieldError } from "helpers";
import type { FormFieldErrorProps } from "types";

export const FormFieldError = <TFormValues extends FieldValues,>({
  errors,
  name,
}: FormFieldErrorProps<TFormValues>): ReactElement | null => {
  const message = getFormFieldError(errors, name);
  return message ? (
    <small aria-live="polite" className="p-error" id={`error-${name}`}>
      {message}
    </small>
  ) : null;
};
