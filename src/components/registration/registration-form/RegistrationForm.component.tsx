import { api } from "helpers/api";
import { useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import {
  FeedbackState,
  FormCheckBox,
  FormInputText,
  SharedButton,
} from "components/shared";
import type { RegistrationFormFields } from "types";
import { registrationSchema } from "../registration-schema/registrationSchema";
import styles from "./RegistrationForm.module.css";

const defaultValues: RegistrationFormFields = {
  confirmPassword: "",
  email: "",
  firstName: "",
  lastName: "",
  password: "",
  termsAccepted: false,
};

export const RegistrationForm = (): ReactElement => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [wasValidated, setWasValidated] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    setValue,
    control,
  } = useForm<RegistrationFormFields>({
    defaultValues,
    mode: "onSubmit",
    resolver: yupResolver(registrationSchema),
  });
  const {
    confirmPassword,
    email,
    firstName,
    lastName,
    password,
    termsAccepted,
  } = useWatch({ control });

  const [failure, setFailure] = useState("");
  const handleValidSubmit: SubmitHandler<
    RegistrationFormFields
  > = async values => {
    setFailure("");
    try {
      await api("auth/register", "POST", {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        termsAccepted: values.termsAccepted,
      });
    } catch (e) {
      setFailure(String(e));
      return;
    }
    setWasValidated(true);
  };

  return (
    <div className={styles.formContainer}>
      {failure && <p role="alert">{failure}</p>}
      <form
        className={styles.form}
        noValidate
        onChange={() => setWasValidated(false)}
        onSubmit={handleSubmit(handleValidSubmit)}
      >
        <div className={styles.nameFields}>
          <FormInputText<RegistrationFormFields>
            autoComplete="given-name"
            errors={errors}
            isRequired
            label="First name"
            maxLength={80}
            name="firstName"
            setValue={setValue}
            value={firstName}
          />
          <FormInputText<RegistrationFormFields>
            autoComplete="family-name"
            errors={errors}
            isRequired
            label="Last name"
            maxLength={80}
            name="lastName"
            setValue={setValue}
            value={lastName}
          />
        </div>
        <FormInputText<RegistrationFormFields>
          autoComplete="email"
          errors={errors}
          isRequired
          label="Email address"
          maxLength={254}
          name="email"
          setValue={setValue}
          type="email"
          value={email}
        />
        <div className={styles.nameFields}>
          <div className={styles.passwordField}>
            <FormInputText<RegistrationFormFields>
              autoComplete="new-password"
              errors={errors}
              isRequired
              label="Password"
              maxLength={128}
              name="password"
              setValue={setValue}
              type={isPasswordVisible ? "text" : "password"}
              value={password}
            />
            <button
              aria-controls="password"
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              aria-pressed={isPasswordVisible}
              className={styles.passwordToggle}
              onClick={() => setIsPasswordVisible(visible => !visible)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={isPasswordVisible ? "pi pi-eye-slash" : "pi pi-eye"}
              />
            </button>
          </div>
          <div className={styles.passwordField}>
            <FormInputText<RegistrationFormFields>
              autoComplete="new-password"
              errors={errors}
              isRequired
              label="Confirm password"
              maxLength={128}
              name="confirmPassword"
              setValue={setValue}
              type={isConfirmationVisible ? "text" : "password"}
              value={confirmPassword}
            />
            <button
              aria-controls="confirmPassword"
              aria-label={
                isConfirmationVisible
                  ? "Hide confirmation password"
                  : "Show confirmation password"
              }
              aria-pressed={isConfirmationVisible}
              className={styles.passwordToggle}
              onClick={() => setIsConfirmationVisible(visible => !visible)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={
                  isConfirmationVisible ? "pi pi-eye-slash" : "pi pi-eye"
                }
              />
            </button>
          </div>
        </div>
        <FormCheckBox<RegistrationFormFields>
          checked={termsAccepted}
          className={styles.terms}
          errors={errors}
          label="I agree to the Terms of Service and Privacy Policy."
          name="termsAccepted"
          setValue={setValue}
        />
        <SharedButton
          className={styles.submitButton}
          disabled={isSubmitting}
          label="Create account"
          loading={isSubmitting}
          type="submit"
        />
        <p className={styles.loginPrompt}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
      {wasValidated && (
        <FeedbackState
          message="Account created. Sign in to continue."
          status="success"
          title="Success"
        />
      )}
    </div>
  );
};
