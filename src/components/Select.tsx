"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";

export interface SelectOption {
  value: string;
  label?: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "multiple" | "size"> {
  /** Or pass <option> and <optgroup> as children. */
  options?: (string | SelectOption)[];
  /** First line that cannot be picked. Add `required` so the form needs a real choice. */
  placeholder?: string;
}

/** The browser's own select, so it opens the native picker on phones. className goes on the box. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ options = [], placeholder, children, className, ...rest }, ref) {
  const props = useFieldProps(rest);
  const start = placeholder !== undefined && props.value === undefined && props.defaultValue === undefined ? { defaultValue: "" } : {};
  return (
    <div className={cx(cls("box"), className)}>
      <select ref={ref} className={cls("box__control", "box__control--select")} {...start} {...props}>
        {placeholder !== undefined && <option value="" disabled>{placeholder}</option>}
        {options.map((o) => {
          const { value, label, disabled } = typeof o === "string" ? { value: o, label: o, disabled: false } : o;
          return <option key={value} value={value} disabled={disabled}>{label ?? value}</option>;
        })}
        {children}
      </select>
      <span className={cls("box__arrow")} aria-hidden="true">↓</span>
    </div>
  );
});
