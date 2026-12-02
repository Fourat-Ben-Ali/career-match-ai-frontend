import { InputTextarea } from "primereact/inputtextarea";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormTextareaProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";

const FormInputTextarea = <TFormValues extends FieldValues>({
  className,
  errors,
  label,
  name,
  setValue,
  value,
  ...props
}: FormTextareaProps<TFormValues>) => {
  const [inputValue, setInputValue] = useSyncedFormValue(value, "");
  const hasError = Boolean(getFormFieldError(errors, name));

  return (
    <div className={formFieldClassNames(className)}>
      {label && <label htmlFor={name}>{label}</label>}
      <InputTextarea
        {...props}
        id={name}
        data-testid={`textarea_${name}`}
        autoResize={props.autoResize ?? true}
        className={classNames({ "p-invalid": hasError })}
        rows={props.rows ?? 4}
        aria-invalid={hasError}
        aria-describedby={
          hasError ? `error-${name}` : props["aria-describedby"]
        }
        name={name}
        value={inputValue}
        onChange={event => {
          setInputValue(event.currentTarget.value);
          updateFormField(setValue, name, event.currentTarget.value);
        }}
      />
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormInputTextarea;
