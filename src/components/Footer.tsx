import type { HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

/** Quiet monospace line. Its children spread across the width. */
export function Footer({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <footer className={cx(cls("footer"), className)} {...rest} />;
}
