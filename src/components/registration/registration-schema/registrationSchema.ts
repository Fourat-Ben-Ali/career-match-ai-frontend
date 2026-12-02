import * as yup from "yup";
import type { RegistrationFormFields } from "types";

export const registrationSchema: yup.ObjectSchema<RegistrationFormFields> =
  yup.object({
    confirmPassword: yup
      .string()
      .oneOf([yup.ref("password")], "Passwords must match.")
      .required("Confirm your password."),
    email: yup
      .string()
      .trim()
      .email("Enter a valid email address.")
      .required("Enter your email address."),
    firstName: yup
      .string()
      .trim()
      .max(80, "First name must be 80 characters or fewer.")
      .required("Enter your first name."),
    lastName: yup
      .string()
      .trim()
      .max(80, "Last name must be 80 characters or fewer.")
      .required("Enter your last name."),
    password: yup
      .string()
      .required("Enter a password.")
      .min(8, "Password must be at least 8 characters."),
    termsAccepted: yup
      .boolean()
      .oneOf([true], "You must accept the terms to continue.")
      .required("You must accept the terms to continue."),
  });
