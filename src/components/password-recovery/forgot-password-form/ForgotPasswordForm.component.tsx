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

  const handleValidSubmit: SubmitHandler<ForgotPasswordFormFields> = () => {
    setWasSubmitted(true);
    reset(defaultValues);
  };

  return (
    <div className={styles.formContainer}>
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
            message="If an account exists for this address, recovery instructions would be sent. This demo does not check accounts or send email."
            status="success"
            title="Request validated"
          />
          <p className={styles.nextStep}>
            <Link to="/reset-password">
              Continue to the demo reset form (no token required)
            </Link>
          </p>
        </>
      )}
    </div>
  );
};
