"use client";

import { forwardRef, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactElement, type Ref, type RefAttributes } from "react";
import { cls, cx } from "../cx.js";
import { useField, useFieldProps } from "../field-context.js";

export type RangePair = [number, number];

interface Shared extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Names the control for screen readers. Inside a Field, the Field's label does this. */
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Turns a value into text, such as (n) => `${n} €`. */
  format?: (value: number) => string;
  /** Shows the value beside the line. On by default. */
  showValue?: boolean;
  /** Name the form sends the value under. A pair sends it twice, low then high. */
  name?: string;
  disabled?: boolean;
}
export interface RangeSingleProps extends Shared {
  value?: number;
  /** Starting value when the component keeps its own state. Defaults to min. */
  defaultValue?: number;
  onChange?: (value: number) => void;
}
export interface RangePairProps extends Shared {
  value?: RangePair;
  /** Starting values when the component keeps its own state. */
  defaultValue?: RangePair;
  onChange?: (value: RangePair) => void;
  /** Names of the two handles for screen readers. */
  handleLabels?: [string, string];
}
export type RangeProps = RangeSingleProps | RangePairProps;

/** Drag to a value. Give it a pair, such as defaultValue={[20, 80]}, to drag between two. */
export const Range = forwardRef(function Range({
  label, min = 0, max = 100, step = 1, format, showValue = true, name, value, defaultValue, onChange, className,
  handleLabels = ["Minimum", "Maximum"], ...rest
}: Omit<RangePairProps, "value" | "defaultValue" | "onChange"> & {
  value?: number | RangePair; defaultValue?: number | RangePair; onChange?: (value: never) => void;
}, ref: Ref<HTMLDivElement>) {
  const field = useField();
  const { id, disabled, required: _required, "aria-describedby": describedBy, "aria-invalid": invalid, ...root } =
    useFieldProps<typeof rest & { required?: boolean }>(rest);
  const first = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useState(defaultValue ?? min);
  const current = value ?? own;
  const pair = Array.isArray(current);
  const values = pair ? current : [current];

  // The fill is drawn from state, so a form reset has to reach the state too.
  const start = useRef(own);
  useEffect(() => {
    const onReset = (e: Event) => {
      if (e.target === first.current?.form && !e.defaultPrevented) setOwn(start.current);
    };
    document.addEventListener("reset", onReset);
    return () => document.removeEventListener("reset", onReset);
  }, []);

  const change = (i: number, n: number) => {
    // The handles meet but do not cross.
    const next = !pair ? n : i === 0 ? [Math.min(n, current[1]), current[1]] : [current[0], Math.max(n, current[0])];
    if (pair && (next as RangePair)[i] === current[i]) return;
    setOwn(next as number | RangePair);
    onChange?.(next as never);
  };

  const at = (n: number) => (max > min ? Math.min(1, Math.max(0, (n - min) / (max - min))) : 0);
  const text = (n: number) => format?.(n) ?? String(n);
  const from = pair ? at(current[0]) : 0;
  const to = at(values[values.length - 1]);

  return (
    <div
      ref={ref}
      className={cx(cls("range", pair && "range--pair", disabled && "range--disabled"), className)}
      {...(pair && { role: "group", "aria-label": label, "aria-labelledby": label === undefined ? field?.labelId : undefined })}
      {...root}
    >
      <div className={cls("range__line")} style={{ "--rui-from": from, "--rui-to": to } as CSSProperties}>
        <span className={cls("range__fill")} />
        {values.map((n, i) => (
          <input
            key={i}
            ref={i === 0 ? first : undefined}
            id={i === 0 ? id : undefined}
            type="range"
            className={cls("range__input")}
            // When both handles sit at the far end, the low one must be on top or neither could move.
            style={pair && i === 0 && from > 0.5 ? { zIndex: 1 } : undefined}
            aria-label={pair ? handleLabels[i] : label}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            aria-valuetext={format && text(n)}
            name={name}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={n}
            onChange={(e) => change(i, e.currentTarget.valueAsNumber)}
          />
        ))}
      </div>
      {showValue && <span className={cls("range__value")} aria-hidden="true">{values.map(text).join(" – ")}</span>}
    </div>
  );
}) as {
  (props: RangeSingleProps & RefAttributes<HTMLDivElement>): ReactElement;
  (props: RangePairProps & RefAttributes<HTMLDivElement>): ReactElement;
};
