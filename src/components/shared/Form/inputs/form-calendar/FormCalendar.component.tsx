import { Calendar } from "primereact/calendar";
import { classNames } from "primereact/utils";
import type { FieldValues } from "react-hook-form";
import type { FormCalendarProps } from "types";
import {
  formFieldClassNames,
  getFormFieldError,
  updateFormField,
  useSyncedFormValue,
} from "helpers";
import { FormFieldError } from "../form-field-error/FormFieldError.component";

const FormCalendar = <TFormValues extends FieldValues>({
  className,
  dateFormat,
  errors,
  isRequired,
  label,
  name,
  setValue,
  value,
  ...props
}: FormCalendarProps<TFormValues>) => {
  const [selectedDate, setSelectedDate] = useSyncedFormValue(value, null);
  const hasError = Boolean(getFormFieldError(errors, name));

  return (
    <div className={formFieldClassNames(className)}>
      {label && (
        <label htmlFor={name}>
          {label}
          {isRequired && " *"}
        </label>
      )}
      <Calendar
        {...props}
        inputId={name}
        data-testid={`calendar_${name}`}
        value={selectedDate}
        maxDate={props.maxDate ?? new Date()}
        dateFormat={dateFormat}
        className={classNames({ "p-invalid": hasError })}
        aria-invalid={hasError}
        onChange={event => {
          setSelectedDate(event.value as Date | null);
          updateFormField(setValue, name, event.value);
        }}
      />
      <FormFieldError errors={errors} name={name} />
    </div>
  );
};

export default FormCalendar;
