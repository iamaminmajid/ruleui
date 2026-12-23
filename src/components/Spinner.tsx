import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  label?: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
}

/** Blinking terminal block. Takes the size and color of the text around it, so it also fits in a Button. */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner({ label = "Loading", hideLabel, className, ...rest }, ref) {
  return (
    <span ref={ref} role="status" className={cx(cls("spinner"), className)} {...rest}>
      <span className={cls("spinner__block")} aria-hidden="true" />
      <span className={cls(hideLabel ? "spinner__hidden" : "spinner__label")}>{label}</span>
    </span>
  );
});
