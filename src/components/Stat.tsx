import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  value: ReactNode;
  /** Small grey text right after the number, such as "%". */
  unit?: ReactNode;
  label: ReactNode;
  /** Content under the number, such as a bar. */
  children?: ReactNode;
}

/** One big number with a label. */
export const Stat = forwardRef<HTMLDivElement, StatProps>(function Stat({ value, unit, label, className, children, ...rest }, ref) {
  return (
    <div ref={ref} className={cx(cls("stat"), className)} {...rest}>
      <p className={cls("stat__line")}>
        <span className={cls("stat__value")}>
          {value}
          {unit !== undefined && <span className={cls("stat__unit")}>{unit}</span>}
        </span>{" "}
        <span className={cls("stat__label")}>{label}</span>
      </p>
      {children}
    </div>
  );
});
