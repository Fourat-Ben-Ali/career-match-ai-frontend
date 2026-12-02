import { MultiSelect } from "primereact/multiselect";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormMultiSelectDropdownProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";
import classes from "./FormMultiSelectDropdown.component.module.css";

const FormMultiSelectDropdown = <TFormValues extends FieldValues>({
  className,
  errors,
  isRequired,
  label,
  name,
  options,
  selectedCountLabel = "Selected",
  setValue,
  value,
  ...props
}: FormMultiSelectDropdownProps<TFormValues>) => {
  const [selectedValues, setSelectedValues] = useSyncedFormValue(value, []);
  const hasError = Boolean(getFormFieldError(errors, name));

  return (
    <div className={classNames(formFieldClassNames(className), classes.root)}>
      <div className={classes.header}>
        {label && (
          <label htmlFor={name}>
            {label}
            {isRequired && " *"}
          </label>
        )}
        <span>
          {selectedCountLabel}: {selectedValues.length}
        </span>
      </div>
      <MultiSelect
        {...props}
        inputId={name}
        data-testid={`input_${name}`}
        value={selectedValues}
        options={options}
        display="chip"
        className={classNames(classes.input, {
          "p-invalid": hasError,
        })}
        onChange={event => {
          setSelectedValues(event.value);
          updateFormField(setValue, name, event.value);
        }}
      />
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormMultiSelectDropdown;
