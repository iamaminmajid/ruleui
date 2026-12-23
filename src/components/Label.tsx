import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface LabelProps extends HTMLAttributes<HTMLElement> {
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4";
  /** Grey instead of black. */
  quiet?: boolean;
}

/** Small monospace text for captions, dates and section names. */
export const Label = forwardRef<HTMLElement, LabelProps>(function Label({ as: Tag = "span", quiet, className, ...rest }, ref) {
  return <Tag ref={ref as never} className={cx(cls("label", quiet && "label--quiet"), className)} {...rest} />;
});
