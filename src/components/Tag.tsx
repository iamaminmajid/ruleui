import type { HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "outline" | "solid" | "dashed";
}

export function Tag({ variant = "outline", className, ...rest }: TagProps) {
  return <span className={cx(cls("tag", variant !== "outline" && `tag--${variant}`), className)} {...rest} />;
}
