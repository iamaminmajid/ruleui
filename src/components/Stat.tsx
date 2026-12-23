import type { HTMLAttributes, ReactNode } from "react";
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
export function Stat({ value, unit, label, className, children, ...rest }: StatProps) {
  return (
    <div className={cx(cls("stat"), className)} {...rest}>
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
}
