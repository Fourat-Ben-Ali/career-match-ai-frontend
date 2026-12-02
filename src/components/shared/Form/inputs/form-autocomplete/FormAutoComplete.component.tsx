import { AutoComplete } from "primereact/autocomplete";
import { classNames } from "primereact/utils";
import { useState } from "react";
import type { FieldValues } from "react-hook-form";
import type { FormAutoCompleteProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";
import classes from "./FormAutoComplete.component.module.css";

const FormAutoComplete = <TFormValues extends FieldValues>({
  className,
  completeMethod,
  errors,
  isLoading,
  label,
  name,
  setValue,
  suggestions = [],
  value,
  ...props
}: FormAutoCompleteProps<TFormValues>) => {
  const [query, setQuery] = useState("");
  const [inputValue, setInputValue] = useSyncedFormValue(value, "");
  const hasError = Boolean(getFormFieldError(errors, name));
  const items = completeMethod
    ? suggestions
    : suggestions.filter(item =>
        item.toLowerCase().includes(query.toLowerCase()),
      );

  return (
    <div className={formFieldClassNames(className)}>
      {label && <label htmlFor={name}>{label}</label>}
      <AutoComplete
        {...props}
        id={name}
        data-testid={`autoComplete_${name}`}
        className={classNames({ "p-invalid": hasError })}
        value={inputValue}
        suggestions={isLoading ? [] : items}
        completeMethod={
          completeMethod ?? (event => setQuery(event.query))
        }
        forceSelection
        onChange={event => {
          setInputValue(event.value);
          updateFormField(setValue, name, event.value);
        }}
      />
      {isLoading && (
        <small className={classes.loading} role="status">
          Loading...
        </small>
      )}
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormAutoComplete;
