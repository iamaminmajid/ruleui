"use client";

import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface FilterOption {
  value: string;
  label?: ReactNode;
  count?: number;
}

export interface FilterPillsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: FilterOption[];
  /** Names the group for screen readers. */
  label: string;
  value?: string;
  /** Starting value when the component keeps its own state. Defaults to the first option. */
  defaultValue?: string;
  onChange?: (value: string) => void;
}

/** One choice at a time from a short list. */
export const FilterPills = forwardRef<HTMLDivElement, FilterPillsProps>(function FilterPills({ options, label, value, defaultValue, onChange, className, ...rest }, ref) {
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const selected = value ?? own;
  return (
    <div ref={ref} role="group" aria-label={label} className={cx(cls("filter-pills"), className)} {...rest}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={cls("filter-pill")}
          aria-pressed={o.value === selected}
          onClick={() => {
            setOwn(o.value);
            onChange?.(o.value);
          }}
        >
          {o.label ?? o.value}
          {o.count !== undefined && <span className={cls("filter-pill__count")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
});
