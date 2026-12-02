import type { DialogProps } from "primereact/dialog";

export type SharedDialogProps = Pick<
  DialogProps,
  | "breakpoints"
  | "children"
  | "className"
  | "closable"
  | "dismissableMask"
  | "draggable"
  | "footer"
  | "header"
  | "modal"
  | "style"
> &
  Required<Pick<DialogProps, "onHide" | "visible">>;
