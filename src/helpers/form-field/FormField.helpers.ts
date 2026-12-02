import { classNames } from "primereact/utils";
import { useState } from "react";
import type {
  FieldErrors,
  FieldError,
  FieldPath,
  FieldPathValue,
  FieldValues,
  UseFormSetValue,
} from "react-hook-form";

export function updateFormField<TFormValues extends FieldValues>(
  setValue: UseFormSetValue<TFormValues>,
  name: FieldPath<TFormValues>,
  value: unknown,
) {
  setValue(name, value as FieldPathValue<TFormValues, typeof name>, {
    shouldDirty: true,
    shouldValidate: true,
    shouldTouch: true,
  });
}

export function getFormFieldError<TFormValues extends FieldValues>(
  errors: FieldErrors<TFormValues>,
  name: FieldPath<TFormValues>,
): string | undefined {
  let current: unknown = errors;

  for (const segment of name.split(".")) {
    if (typeof current !== "object" || current === null) return undefined;
    current = (current as Record<string, unknown>)[segment];
  }

  if (typeof current !== "object" || current === null) return undefined;
  const message = (current as FieldError).message;
  return typeof message === "string" ? message : undefined;
}

export function formFieldClassNames(className?: string) {
  return classNames("field", className);
}

export function useSyncedFormValue<TValue>(
  value: TValue | undefined,
  initialValue: TValue,
) {
  const [state, setState] = useState({
    source: value,
    current: value ?? initialValue,
  });

  if (state.source !== value) {
    setState({
      source: value,
      current: value ?? initialValue,
    });
  }

  return [
    state.current,
    (current: TValue) => setState({ source: value, current }),
  ] as const;
}
