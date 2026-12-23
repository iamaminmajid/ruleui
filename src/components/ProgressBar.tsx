import { forwardRef, useId, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: ReactNode;
  /** Leave out while the length is unknown. */
  value?: number;
  max?: number;
  /** Text at the right, such as "3 of 8 files". A percentage by default. */
  valueText?: string;
}

/** How far a task has got. For a score, use Meter. */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar({ label, value, max = 100, valueText, className, ...rest }, ref) {
  const id = useId();
  const known = value !== undefined;
  const now = Math.min(Math.max(value ?? 0, 0), max);
  const percent = max > 0 ? (now / max) * 100 : 0;
  const text = valueText ?? (known ? `${Math.round(percent)}%` : undefined);
  return (
    <div ref={ref} className={cx(cls("bar"), className)} {...rest}>
      <div className={cls("bar__head")}>
        <span id={id}>{label}</span>
        {text && <span className={cls("bar__value")} aria-hidden="true">{text}</span>}
      </div>
      <div
        role="progressbar"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={known ? now : undefined}
        aria-valuetext={text}
        className={cls("bar__track", !known && "bar__track--unknown")}
      >
        {known && <span className={cls("bar__fill")} style={{ width: `${percent}%` }} />}
      </div>
    </div>
  );
});
