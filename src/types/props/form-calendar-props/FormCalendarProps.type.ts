import type { CalendarProps } from "primereact/calendar";
import type { FieldValues } from "react-hook-form";
import type { FormFieldProps } from "../form-field-props/FormFieldProps.type";

export type FormCalendarProps<TFormValues extends FieldValues> =
  FormFieldProps<TFormValues> &
    Omit<CalendarProps, "name" | "value" | "onChange"> & {
      value?: Date | null;
      dateFormat?: string;
    };
