import { Dropdown } from "primereact/dropdown";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormCountrySelectProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";  
const FormCountrySelect = <TFormValues extends FieldValues>({
  className,
  errors,
  label,
  locale = "en",
  name,
  options,
  placeholder = "Select country",
  setValue,
  value,
  ...props
}: FormCountrySelectProps<TFormValues>) => {
  const [selectedValue, setSelectedValue] = useSyncedFormValue(value, "");
  const hasError = Boolean(getFormFieldError(errors, name));
  const countryNames = new Intl.DisplayNames([locale], { type: "region" });

  return (
    <div className={formFieldClassNames(className)}>
      {label && <label htmlFor={name}>{label}</label>}
      <Dropdown
        {...props}
        inputId={name}
        data-testid="FormCountrySelect-dropdown"
        options={options}
        value={selectedValue}
        optionLabel="label"
        optionValue="value"
        placeholder={placeholder}
        filter
        className={classNames({ "p-invalid": hasError })}
        valueTemplate={item =>
          item && typeof item.value === "string"
            ? countryNames.of(item.value) ?? item.label
            : placeholder
        }
        itemTemplate={item =>
          item && typeof item.value === "string"
            ? countryNames.of(item.value) ?? item.label
            : null
        }
        onChange={event => {
          setSelectedValue(event.value);
          updateFormField(setValue, name, event.value);
        }}
      />
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormCountrySelect;
