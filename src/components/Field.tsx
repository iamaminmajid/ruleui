"use client";

import { forwardRef, useId, useMemo, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { FieldContext } from "../field-context.js";

export interface FieldProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Help shown under the label. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Marks the control as invalid. */
  error?: ReactNode;
  /** Word on the inverted label before the error. */
  errorLabel?: string;
  required?: boolean;
  disabled?: boolean;
  /** Set when the child is a group, such as RadioGroup, and not a single control. */
  group?: boolean;
}

/** Label, hint and error around one control, joined up for screen readers. */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field({ label, hint, error, errorLabel = "error", required = false, disabled = false, group, children, className, ...rest }, ref) {
  const uid = useId();
  const id = `${uid}control`;
  const labelId = `${uid}label`;
  const invalid = !!error;
  const describedBy = [hint && `${uid}hint`, invalid && `${uid}error`].filter(Boolean).join(" ") || undefined;
  const state = useMemo(() => ({ id, labelId, describedBy, invalid, required, disabled }), [id, labelId, describedBy, invalid, required, disabled]);
  const text = (
    <>
      {label}
      {required && <span aria-hidden="true"> *</span>}
    </>
  );
  return (
    <div ref={ref} className={cx(cls("field"), className)} {...rest}>
      {group
        ? <span id={labelId} className={cls("field__label")}>{text}</span>
        : <label id={labelId} htmlFor={id} className={cls("field__label")}>{text}</label>}
      {hint && <p id={`${uid}hint`} className={cls("field__hint")}>{hint}</p>}
      <FieldContext.Provider value={state}>{children}</FieldContext.Provider>
      {invalid && (
        <p id={`${uid}error`} role="alert" className={cls("field__error")}>
          <span className={cls("field__error-label")}>{errorLabel}</span> {error}
        </p>
      )}
    </div>
  );
});
