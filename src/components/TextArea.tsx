"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";

export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Several lines of text. Grows with its content where the browser supports it. className goes on the box. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ className, ...rest }, ref) {
  const props = useFieldProps({ rows: 3, ...rest, placeholder: rest.placeholder || " " });
  return (
    <div className={cx(cls("box"), className)}>
      <textarea ref={ref} className={cls("box__control", "box__control--area")} {...props} />
    </div>
  );
});
