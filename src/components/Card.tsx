import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** Short mark in a black box before the title, such as "A". */
  index?: ReactNode;
  /** Heading level of the title. */
  level?: 2 | 3 | 4;
  /** Border on all sides instead of a line on top. */
  boxed?: boolean;
}

/** Titled box for any content. */
export const Card = forwardRef<HTMLElement, CardProps>(function Card({ title, index, level = 3, boxed, className, children, ...rest }, ref) {
  const Heading = `h${level}` as "h2" | "h3" | "h4";
  return (
    <article ref={ref} className={cx(cls("card", boxed && "card--boxed"), className)} {...rest}>
      <Heading className={cls("card__title")}>
        {index !== undefined && <><span className={cls("card__index")}>{index}</span>{" "}</>}
        <span>{title}</span>
      </Heading>
      {children}
    </article>
  );
});
