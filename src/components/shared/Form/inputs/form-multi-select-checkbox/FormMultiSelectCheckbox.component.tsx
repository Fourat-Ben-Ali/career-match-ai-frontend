import { Checkbox } from "primereact/checkbox";
import type { FieldValues } from "react-hook-form";
import type { FormMultiSelectCheckboxProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";
import classes from "./FormMultiSelectCheckbox.component.module.css";

const FormMultiSelectCheckbox = <TFormValues extends FieldValues>({
  className,
  disabled,
  errors,
  label,
  name,
  options,
  setValue,
  value,
}: FormMultiSelectCheckboxProps<TFormValues>) => {
  const [selectedValues, setSelectedValues] = useSyncedFormValue(value, []);
  const hasError = Boolean(getFormFieldError(errors, name));

  const toggleOption = (optionValue: unknown) => {
    const nextValue = selectedValues.includes(optionValue)
      ? selectedValues.filter(item => item !== optionValue)
      : [...selectedValues, optionValue];
    setSelectedValues(nextValue);
    updateFormField(setValue, name, nextValue);
  };

  return (
    <div className={formFieldClassNames(className)}>
      {label && <span className={classes.label}>{label}</span>}
      <div className={classes.options}>
        {options.map(option => (
          <div className={classes.option} key={String(option.value)}>
            <Checkbox
              inputId={`${name}_${String(option.value)}`}
              value={option.value}
              checked={selectedValues.includes(option.value)}
              disabled={disabled}
              aria-invalid={hasError}
              onChange={() => toggleOption(option.value)}
            />
            <label htmlFor={`${name}_${String(option.value)}`}>
              {option.label}
            </label>
          </div>
        ))}
      </div>
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormMultiSelectCheckbox;
