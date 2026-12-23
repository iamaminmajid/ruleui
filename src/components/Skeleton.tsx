import { forwardRef, type HTMLAttributes } from "react";
import { cls, cx } from "../cx.js";

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Text bars to draw. The last one is shorter. */
  lines?: number;
  /** Draws one block of this height instead, for a picture or a card. */
  height?: number | string;
}

/** Hidden from screen readers. Put aria-busy on the area that is loading, or a Spinner next to it. */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton({ lines = 3, height, className, ...rest }, ref) {
  return (
    <div ref={ref} aria-hidden="true" className={cx(cls("skeleton"), className)} {...rest}>
      {height !== undefined
        ? <span className={cls("skeleton__block")} style={{ height }} />
        : Array.from({ length: lines }, (_, i) => <span key={i} className={cls("skeleton__line")} />)}
    </div>
  );
});
