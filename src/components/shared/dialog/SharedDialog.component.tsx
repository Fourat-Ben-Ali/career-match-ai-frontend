import type { ReactElement } from "react";
import { Dialog } from "primereact/dialog";
import { classNames } from "primereact/utils";
import type { SharedDialogProps } from "types";
import styles from "./SharedDialog.module.css";

const SharedDialog = ({
  className,
  dismissableMask = true,
  modal = true,
  ...props
}: SharedDialogProps): ReactElement => (
  <Dialog
    {...props}
    className={classNames(styles.dialog, className)}
    dismissableMask={dismissableMask}
    modal={modal}
  />
);

export default SharedDialog;
