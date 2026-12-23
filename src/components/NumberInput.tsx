"use client";

import { forwardRef, useImperativeHandle, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Unit shown after the number. */
  unit?: ReactNode;
  decreaseLabel?: string;
  increaseLabel?: string;
}

/** Number with minus and plus buttons. min, max and step work as on a native input. className goes on the box. */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { unit, decreaseLabel = "Decrease", increaseLabel = "Increase", className, ...rest }, ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const props = useFieldProps({ ...rest, placeholder: rest.placeholder || " " });
  const locked = props.disabled || props.readOnly;

  const step = (up: boolean) => {
    const el = input.current!;
    const before = el.value;
    // Browsers refuse to step when step="any", so count in ones.
    const any = el.step === "any";
    if (any) el.step = "1";
    if (up) el.stepUp();
    else el.stepDown();
    if (any) el.step = "any";
    // Tell React and the form, as typing would.
    if (el.value !== before) {
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  // The up and down keys already step the input, so the buttons stay out of the Tab order.
  const button = (up: boolean, label: string) => (
    <button type="button" tabIndex={-1} className={cls("box__step")} aria-label={label} disabled={locked} onClick={() => step(up)}>
      {up ? "+" : "−"}
    </button>
  );
  return (
    <div className={cx(cls("box", "box--number"), className)}>
      {button(false, decreaseLabel)}
      <input ref={input} type="number" className={cls("box__control", "box__control--number")} {...props} />
      {unit && <span className={cls("box__side")}>{unit}</span>}
      {button(true, increaseLabel)}
    </div>
  );
});
