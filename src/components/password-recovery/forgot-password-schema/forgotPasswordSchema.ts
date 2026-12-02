import * as yup from "yup";
import type { ForgotPasswordFormFields } from "types";

export const forgotPasswordSchema: yup.ObjectSchema<ForgotPasswordFormFields> =
  yup.object({
    email: yup
      .string()
      .trim()
      .email("Enter a valid email address.")
      .required("Enter your email address."),
  });
