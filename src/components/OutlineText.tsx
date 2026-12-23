import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface OutlineTextProps extends HTMLAttributes<HTMLSpanElement> {
  /** Thicker line, for very large words. */
  heavy?: boolean;
  /** Turns solid under the mouse. */
  fillOnHover?: boolean;
}

/** Hollow words for large headings. The inside is the page background colour, so use it directly on the page. */
export const OutlineText = forwardRef<HTMLSpanElement, OutlineTextProps>(function OutlineText({ heavy, fillOnHover, className, ...rest }, ref) {
  return <span ref={ref} className={cx(cls("outline-text", heavy && "outline-text--heavy", fillOnHover && "outline-text--fill"), className)} {...rest} />;
});
