import * as yup from "yup";
import type { ResetPasswordFormFields } from "types";

export const resetPasswordSchema: yup.ObjectSchema<ResetPasswordFormFields> =
  yup.object({
    confirmPassword: yup
      .string()
      .required("Confirm your new password.")
      .oneOf([yup.ref("password")], "Passwords must match."),
    password: yup
      .string()
      .required("Enter a new password.")
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be 128 characters or fewer."),
  });
