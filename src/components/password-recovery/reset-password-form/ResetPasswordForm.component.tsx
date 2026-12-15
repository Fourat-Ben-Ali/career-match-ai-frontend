import { api } from "helpers/api";
import { useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import { FeedbackState, FormInputText, SharedButton } from "components/shared";
import type { ResetPasswordFormFields } from "types";
import { resetPasswordSchema } from "../reset-password-schema/resetPasswordSchema";
import styles from "./ResetPasswordForm.module.css";

const defaultValues: ResetPasswordFormFields = {
  confirmPassword: "",
  password: "",
};

export const ResetPasswordForm = (): ReactElement => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [wasValidated, setWasValidated] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    reset,
    setValue,
    control,
  } = useForm<ResetPasswordFormFields>({
    defaultValues,
    mode: "onSubmit",
    resolver: yupResolver(resetPasswordSchema),
  });
  const { confirmPassword, password } = useWatch({ control });

  const [failure, setFailure] = useState("");
  const handleValidSubmit: SubmitHandler<
    ResetPasswordFormFields
  > = async values => {
    setFailure("");
    try {
      await api("auth/reset-password", "POST", {
        token: new URLSearchParams(location.search).get("token"),
        newPassword: values.password,
      });
    } catch (e) {
      setFailure(String(e));
      return;
    }
    setWasValidated(true);
    reset(defaultValues);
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
        <div className={styles.passwordField}>
          <FormInputText<ResetPasswordFormFields>
            autoComplete="new-password"
            errors={errors}
            isRequired
            label="New password"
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
          <FormInputText<ResetPasswordFormFields>
            autoComplete="new-password"
            errors={errors}
            isRequired
            label="Confirm new password"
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
        <SharedButton
          className={styles.submitButton}
          disabled={isSubmitting}
          label="Reset password"
          loading={isSubmitting}
          type="submit"
        />
        <p className={styles.returnPrompt}>
          <Link to="/login">Return to sign in</Link>
        </p>
      </form>
      {wasValidated && (
        <FeedbackState
          message="Password updated. Sign in with your new password."
          status="success"
          title="Success"
        />
      )}
    </div>
  );
};
