"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cls } from "../cx.js";
import { useFieldProps } from "../field-context.js";
import { Choice, choiceProps, type ChoiceText } from "./Choice.js";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role">, ChoiceText {}

/** For a setting that applies at once. Use Checkbox for a choice that is sent with a form. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, description, className, ...rest }, ref) {
  const uid = useId();
  const props = useFieldProps(rest);
  return (
    <Choice uid={uid} label={label} description={description} className={className}>
      <input {...props} {...choiceProps(uid, { label, description }, props["aria-describedby"])} ref={ref} type="checkbox" role="switch" className={cls("switch")} />
    </Choice>
  );
});
