import { api } from "helpers/api";
import { useState, type ReactElement } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import {
  FeedbackState,
  FormCheckBox,
  FormInputText,
  SharedButton,
} from "components/shared";
import { useAppDispatch, useAppSelector } from "app-state/hooks";
import {
  clearAuthenticationError,
  setAuthenticationError,
  signInSucceeded,
} from "app-state/authentication/authentication.slice";
import { saveSession } from "app-state/authentication/authentication.storage";
import type { LoginFormFields } from "types";
import { loginSchema } from "../login-schema/loginSchema";
import styles from "./LoginForm.module.css";

const defaultValues: LoginFormFields = {
  email: "",
  password: "",
  rememberMe: false,
};

export const LoginForm = (): ReactElement => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authenticationError = useAppSelector(state => state.auth.errorMessage);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    setValue,
    control,
  } = useForm<LoginFormFields>({
    defaultValues,
    mode: "onSubmit",
    resolver: yupResolver(loginSchema),
  });
  const { email, password, rememberMe } = useWatch({ control });

  const handleValidSubmit: SubmitHandler<LoginFormFields> = async values => {
    try {
      const session = await api<{ accessToken: string }>(
        "auth/login",
        "POST",
        values,
      );
      saveSession(session.accessToken, values.rememberMe);
      dispatch(signInSucceeded());
      navigate("/app", { replace: true });
    } catch (error) {
      dispatch(setAuthenticationError(String(error)));
    }
  };

  return (
    <div className={styles.formContainer}>
      <form
        className={styles.form}
        noValidate
        onChange={() => dispatch(clearAuthenticationError())}
        onSubmit={handleSubmit(handleValidSubmit)}
      >
        <FormInputText<LoginFormFields>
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
        <div className={styles.passwordField}>
          <FormInputText<LoginFormFields>
            autoComplete="current-password"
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
        <div className={styles.formOptions}>
          <FormCheckBox<LoginFormFields>
            checked={rememberMe}
            className={styles.rememberMe}
            errors={errors}
            label="Remember me"
            name="rememberMe"
            setValue={setValue}
          />
          <Link className={styles.recoveryLink} to="/forgot-password">
            Forgot password?
          </Link>
        </div>
        <SharedButton
          className={styles.submitButton}
          disabled={isSubmitting}
          label="Sign in"
          loading={isSubmitting}
          type="submit"
        />
        <p className={styles.registrationPrompt}>
          New to CareerMatch AI? <Link to="/register">Create an account</Link>
        </p>
      </form>
      {authenticationError && (
        <FeedbackState
          message={authenticationError}
          status="error"
          title="Sign-in unavailable"
        />
      )}
    </div>
  );
};
