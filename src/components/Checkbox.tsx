"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type InputHTMLAttributes } from "react";
import { cls } from "../cx.js";
import { useFieldProps } from "../field-context.js";
import { Choice, choiceProps, type ChoiceText } from "./Choice.js";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type">, ChoiceText {
  /** Partly on, for a box that stands for a group. Looks only: checked still decides what a form sends. */
  indeterminate?: boolean;
}

/** Solid is on, outline is off, hatched is partly on. Takes the props of a native checkbox. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, indeterminate, className, ...rest }, ref,
) {
  const uid = useId();
  const own = useRef<HTMLInputElement>(null);
  const props = useFieldProps(rest);
  useImperativeHandle(ref, () => own.current!, []);
  // No dependencies: a click clears indeterminate in the browser, so set it again after every render.
  useEffect(() => {
    if (indeterminate !== undefined) own.current!.indeterminate = indeterminate;
  });
  return (
    <Choice uid={uid} label={label} description={description} className={className}>
      <input {...props} {...choiceProps(uid, { label, description }, props["aria-describedby"])} ref={own} type="checkbox" className={cls("checkbox")} />
    </Choice>
  );
});
