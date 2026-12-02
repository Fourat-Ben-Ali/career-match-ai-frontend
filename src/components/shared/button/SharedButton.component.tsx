import type { ReactElement } from "react";
import { Button } from "primereact/button";
import { classNames } from "primereact/utils";
import type { SharedButtonProps } from "types";
import styles from "./SharedButton.module.css";

const SharedButton = ({
  appearance = "primary",
  className,
  type = "button",
  ...props
}: SharedButtonProps): ReactElement => (
  <Button
    {...props}
    className={classNames(styles.button, styles[appearance], className)}
    outlined={appearance === "secondary"}
    severity={appearance === "primary" ? "success" : "secondary"}
    text={appearance === "text"}
    type={type}
  />
);

export default SharedButton;
