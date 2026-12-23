import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "outline" | "solid" | "dashed";
}

export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag({ variant = "outline", className, ...rest }, ref) {
  return <span ref={ref} className={cx(cls("tag", variant !== "outline" && `tag--${variant}`), className)} {...rest} />;
});
