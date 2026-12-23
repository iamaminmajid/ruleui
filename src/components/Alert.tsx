import type { HTMLAttributes, ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** An error has a thick border and is announced at once. */
  tone?: "note" | "error";
  /** Inverted word at the top. "Note" or "Error" by default. */
  label?: ReactNode;
  title?: ReactNode;
}

export function Alert({ tone = "note", label = tone === "error" ? "Error" : "Note", title, children, className, ...rest }: AlertProps) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx(cls("alert", tone === "error" && "alert--error"), className)} {...rest}>
      <span className={cls("alert__label")}>{label}</span>
      <div className={cls("alert__body")}>
        {title && <p className={cls("alert__title")}>{title}</p>}
        {children}
      </div>
    </div>
  );
}
