import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

/** Quiet monospace line. Its children spread across the width. */
export const Footer = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function Footer({ className, ...rest }, ref) {
  return <footer ref={ref} className={cx(cls("footer"), className)} {...rest} />;
});
