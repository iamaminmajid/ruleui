import { forwardRef, useId, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: ReactNode;
  value: number;
  min?: number;
  max?: number;
  /** Draws a tick to compare with, such as the last run. */
  compare?: number;
  /** Says what the tick is, for screen readers. */
  compareLabel?: string;
  /** Short text after the value, such as "▲ 0.02". */
  note?: ReactNode;
  /** Hatched bar and inverted note. */
  worse?: boolean;
  format?: (value: number) => string;
}

/** A score on a fixed scale. For a running task, use ProgressBar. */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter({
  label, value, min = 0, max = 100, compare, compareLabel = "compared with", note, worse, format = String, className, ...rest
}, ref) {
  const id = useId();
  const noteId = useId();
  const at = (v: number) => `${max > min ? (Math.min(Math.max(v, min), max) - min) / (max - min) * 100 : 0}%`;
  return (
    <div ref={ref} className={cx(cls("bar", "meter", worse && "meter--worse"), className)} {...rest}>
      <div className={cls("bar__head")}>
        <span id={id}>{label}</span>
        <span className={cls("bar__value")}>
          <span aria-hidden="true">{format(value)}</span>
          {note !== undefined && <span id={noteId} className={cls("meter__note")}>{note}</span>}
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-describedby={note !== undefined ? noteId : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.min(Math.max(value, min), max)}
        aria-valuetext={compare === undefined ? format(value) : `${format(value)}, ${compareLabel} ${format(compare)}`}
        className={cls("bar__track")}
      >
        <span className={cls("bar__fill")} style={{ width: at(value) }} />
        {compare !== undefined && <span className={cls("meter__tick")} style={{ left: at(compare) }} />}
      </div>
    </div>
  );
});
