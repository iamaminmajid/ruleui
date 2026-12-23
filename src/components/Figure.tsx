import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface FigureProps extends HTMLAttributes<HTMLElement> {
  caption: ReactNode;
  /** Adds "fig. 1 · " before the caption. */
  number?: number;
  /** Black border around the picture and caption. */
  framed?: boolean;
}

export const Figure = forwardRef<HTMLElement, FigureProps>(function Figure({ caption, number, framed, className, children, ...rest }, ref) {
  return (
    <figure ref={ref} className={cx(cls("figure", framed && "figure--framed"), className)} {...rest}>
      {children}
      <figcaption className={cls("figure__caption")}>
        {number !== undefined && `fig. ${number} · `}
        {caption}
      </figcaption>
    </figure>
  );
});
