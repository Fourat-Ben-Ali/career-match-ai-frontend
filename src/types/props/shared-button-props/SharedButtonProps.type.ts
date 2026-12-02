import type { ButtonProps } from "primereact/button";

export type SharedButtonProps = Omit<
  ButtonProps,
  "outlined" | "severity" | "text"
> & {
  appearance?: "primary" | "secondary" | "text";
};
