import type { ReactNode } from "react";

export type FeedbackStateProps = {
  action?: ReactNode;
  message: string;
  status: "empty" | "error" | "loading" | "success";
  title?: string;
};
