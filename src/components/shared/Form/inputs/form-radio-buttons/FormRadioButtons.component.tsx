import { RadioButton } from "primereact/radiobutton";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormRadioButtonsProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";
import classes from "./FormRadioButtons.component.module.css";

const FormRadioButtons = <TFormValues extends FieldValues>({
  className,
  disabled,
  errors,
  isRequired,
  label,
  name,
  options,
  setValue,
  value,
}: FormRadioButtonsProps<TFormValues>) => {
  const [selectedValue, setSelectedValue] = useSyncedFormValue(value, undefined);
  const hasError = Boolean(getFormFieldError(errors, name));

  return (
    <div className={classNames(formFieldClassNames(className), classes.group)}>
      {label && (
        <span className={classes.label}>
          {label}
          {isRequired && " *"}
        </span>
      )}
      <div className={classes.options}>
        {options.map(option => (
          <div className={classes.option} key={String(option.value)}>
            <RadioButton
              inputId={`${name}_${String(option.value)}`}
              value={option.value}
              checked={selectedValue === option.value}
              disabled={disabled}
              aria-invalid={hasError}
              onChange={event => {
                setSelectedValue(event.value);
                updateFormField(setValue, name, event.value);
              }}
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

export default FormRadioButtons;
