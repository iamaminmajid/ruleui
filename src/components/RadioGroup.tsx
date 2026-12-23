"use client";

import { forwardRef, useId, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { useField, useFieldProps } from "../field-context.js";
import { Choice, choiceProps } from "./Choice.js";

export interface RadioOption {
  value: string;
  label?: ReactNode;
  /** Grey text under the label. */
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: RadioOption[];
  /** Names the group for screen readers. Inside a Field, the Field's label does this. */
  label?: string;
  value?: string;
  /** Starting value when the browser keeps the state. Nothing is picked without it. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Name the form sends the value under. */
  name?: string;
  /** Horizontal puts the text under each stop, and turns vertical on phones. */
  orientation?: "vertical" | "horizontal";
  required?: boolean;
  disabled?: boolean;
}

/** One choice from a few, as stops on a line. */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup({ options, label, value, defaultValue, onChange, name, orientation = "vertical", className, ...rest }, ref) {
  const uid = useId();
  const field = useField();
  const { required, disabled, ...group } = useFieldProps(rest);
  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      aria-labelledby={label === undefined ? field?.labelId : undefined}
      aria-required={required}
      aria-disabled={disabled}
      aria-orientation={orientation}
      className={cx(cls("radio-group", `radio-group--${orientation}`), className)}
      {...group}
    >
      {options.map((o, i) => {
        const text = { label: o.label ?? o.value, description: o.description };
        return (
          <Choice key={o.value} uid={`${uid}${i}`} {...text}>
            <input
              {...choiceProps(`${uid}${i}`, text)}
              type="radio"
              className={cls("radio")}
              name={name ?? uid}
              value={o.value}
              required={required}
              disabled={disabled || o.disabled}
              {...(value !== undefined ? { checked: o.value === value } : { defaultChecked: o.value === defaultValue })}
              onChange={() => onChange?.(o.value)}
            />
          </Choice>
        );
      })}
    </div>
  );
});
