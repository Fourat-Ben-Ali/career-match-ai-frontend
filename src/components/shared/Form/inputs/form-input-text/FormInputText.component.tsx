import { InputText } from "primereact/inputtext";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormInputProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";
import classes from "./FormInputText.component.module.css";

const FormInputText = <TFormValues extends FieldValues>({
  className,
  errors,
  isRequired,
  label,
  name,
  setValue,
  type,
  value,
  ...props
}: FormInputProps<TFormValues>) => {
  const [inputValue, setInputValue] = useSyncedFormValue(
    value == null ? undefined : String(value),
    "",
  );
  const hasError = Boolean(getFormFieldError(errors, name));

  return (
    <div className={formFieldClassNames(className)}>
      {label && (
        <label htmlFor={name}>
          {label}
          {isRequired && " *"}
        </label>
      )}
      <InputText
        {...props}
        id={name}
        data-testid={`input_${name}`}
        className={classNames({
          "p-invalid": hasError,
          [classes["FormInputText-washingInstructions"]]:
            name === "washingInstructions",
        })}
        aria-invalid={hasError}
        aria-describedby={
          hasError ? `error-${name}` : props["aria-describedby"]
        }
        name={name}
        type={type}
        value={inputValue}
        onChange={event => {
          const nextValue = event.currentTarget.value;
          setInputValue(nextValue);
          updateFormField(
            setValue,
            name,
            nextValue === ""
              ? undefined
              : type === "number"
                ? Number(nextValue)
                : nextValue,
          );
        }}
      />
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormInputText;
