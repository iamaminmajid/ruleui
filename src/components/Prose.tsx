import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

/** Styles plain HTML for long reading: paragraphs, headings, lists, quotes, links, code and pictures. */
export const Prose = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Prose({ className, ...rest }, ref) {
  return <div ref={ref} className={cx(cls("prose"), className)} {...rest} />;
});
