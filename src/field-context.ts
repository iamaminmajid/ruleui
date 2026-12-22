"use client";

import { createContext, useContext } from "react";

export interface FieldState {
  /** For the control, so the label points at it. */
  id: string;
  /** For group controls such as RadioGroup, which use aria-labelledby. */
  labelId: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

export const FieldContext = createContext<FieldState | null>(null);

interface ControlProps {
  id?: string;
  required?: boolean;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/** Fills in what the surrounding Field knows. Props set on the control win. Outside a Field it changes nothing. */
export function useFieldProps<P extends ControlProps>(props: P): P {
  const field = useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? field.id,
    required: props.required ?? (field.required || undefined),
    disabled: props.disabled ?? (field.disabled || undefined),
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
    "aria-describedby": [field.describedBy, props["aria-describedby"]].filter(Boolean).join(" ") || undefined,
  };
}

/** The Field around this control, if any. */
export const useField = () => useContext(FieldContext);
