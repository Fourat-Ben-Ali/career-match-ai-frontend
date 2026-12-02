import * as yup from "yup";
import type { LoginFormFields } from "types";

export const loginSchema: yup.ObjectSchema<LoginFormFields> = yup.object({
  email: yup
    .string()
    .trim()
    .email("Enter a valid email address.")
    .required("Enter your email address."),
  password: yup.string().required("Enter your password."),
  rememberMe: yup.boolean().required(),
});
