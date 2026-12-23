"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Small text or an icon inside the box, before the value. */
  before?: ReactNode;
  /** The same, after the value. */
  after?: ReactNode;
}

/** One line of text. Takes any native input prop, such as type="email". className goes on the box. */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput({ before, after, className, ...rest }, ref) {
  // The box is dashed while empty. The browser only reports "empty" when there is a placeholder.
  const props = useFieldProps({ type: "text", ...rest, placeholder: rest.placeholder || " " });
  return (
    <div className={cx(cls("box"), className)}>
      {before && <span className={cls("box__side")}>{before}</span>}
      <input ref={ref} className={cls("box__control")} {...props} />
      {after && <span className={cls("box__side")}>{after}</span>}
    </div>
  );
});
