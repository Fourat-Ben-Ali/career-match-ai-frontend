import { api } from "helpers/api";
import { useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import { FeedbackState, FormInputText, SharedButton } from "components/shared";
import type { ForgotPasswordFormFields } from "types";
import { forgotPasswordSchema } from "../forgot-password-schema/forgotPasswordSchema";
import styles from "./ForgotPasswordForm.module.css";

const defaultValues: ForgotPasswordFormFields = {
  email: "",
};

export const ForgotPasswordForm = (): ReactElement => {
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    reset,
    setValue,
    control,
  } = useForm<ForgotPasswordFormFields>({
    defaultValues,
    mode: "onSubmit",
    resolver: yupResolver(forgotPasswordSchema),
  });
  const email = useWatch({ control, name: "email" });

  const [failure, setFailure] = useState("");
  const handleValidSubmit: SubmitHandler<
    ForgotPasswordFormFields
  > = async values => {
    setFailure("");
    try {
      await api("auth/forgot-password", "POST", values);
    } catch (e) {
      setFailure(String(e));
      return;
    }
    setWasSubmitted(true);
    reset(defaultValues);
  };

  return (
    <div className={styles.formContainer}>
      {failure && <p role="alert">{failure}</p>}
      <form
        className={styles.form}
        noValidate
        onChange={() => setWasSubmitted(false)}
        onSubmit={handleSubmit(handleValidSubmit)}
      >
        <FormInputText<ForgotPasswordFormFields>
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
        <SharedButton
          className={styles.submitButton}
          disabled={isSubmitting}
          label="Continue"
          loading={isSubmitting}
          type="submit"
        />
        <p className={styles.returnPrompt}>
          Remembered your password? <Link to="/login">Sign in</Link>
        </p>
      </form>
      {wasSubmitted && (
        <>
          <FeedbackState
            message="If the address is registered, check your inbox for a reset link."
            status="success"
            title="Success"
          />
        </>
      )}
    </div>
  );
};
