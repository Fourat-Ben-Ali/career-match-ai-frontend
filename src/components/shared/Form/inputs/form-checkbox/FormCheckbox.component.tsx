import { Checkbox } from "primereact/checkbox";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormCheckBoxProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";

const FormCheckBox = <TFormValues extends FieldValues>({
  checked,
  className,
  errors,
  label,
  name,
  onChangeValue,
  setValue,
  value,
  ...props
}: FormCheckBoxProps<TFormValues>) => {
  const [isChecked, setIsChecked] = useSyncedFormValue(
    checked ?? value,
    false,
  );
  const hasError = Boolean(getFormFieldError(errors, name));

  return (
    <div className={formFieldClassNames(className)}>
      <Checkbox
        {...props}
        inputId={name}
        data-testid={`checkbox_${name}`}
        checked={isChecked}
        className={classNames({ "p-invalid": hasError })}
        aria-invalid={hasError}
        aria-describedby={
          hasError ? `error-${name}` : props["aria-describedby"]
        }
        onChange={event => {
          const nextValue = Boolean(event.checked);
          setIsChecked(nextValue);
          updateFormField(setValue, name, nextValue);
          onChangeValue?.(name, nextValue);
        }}
      />
      {label && <label htmlFor={name}>{label}</label>}
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormCheckBox;
