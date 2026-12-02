import { Dropdown } from "primereact/dropdown";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormDropdownProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";

const FormDropdown = <TFormValues extends FieldValues>({
  className,
  defaultValue,
  errors,
  isRequired,
  label,
  name,
  options,
  optionLabel,
  setValue,
  value,
  withFilter,
  ...props
}: FormDropdownProps<TFormValues>) => {
  const [selectedValue, setSelectedValue] = useSyncedFormValue(
    value ?? defaultValue,
    undefined,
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
      <Dropdown
        {...props}
        inputId={name}
        data-testid={`dropDown_${name}`}
        value={selectedValue}
        options={options}
        optionLabel={optionLabel}
        filter={withFilter}
        className={classNames({ "p-invalid": hasError })}
        onChange={event => {
          setSelectedValue(event.value);
          updateFormField(setValue, name, event.value);
        }}
      />
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormDropdown;
