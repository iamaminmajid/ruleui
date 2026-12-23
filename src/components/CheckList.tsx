import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface CheckListProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  items: ReactNode[];
  /** Two columns become one when there is no room. */
  columns?: 1 | 2;
}

/** Short lined list with ticks. For ticks people can change, use Checkbox. */
export const CheckList = forwardRef<HTMLUListElement, CheckListProps>(function CheckList({ items, columns = 1, className, ...rest }, ref) {
  return (
    // Safari stops announcing a list when its bullets are removed, so the role is set by hand.
    <ul ref={ref} role="list" className={cx(cls("check-list", columns === 2 && "check-list--two"), className)} {...rest}>
      {items.map((item, i) => (
        <li key={i} className={cls("check-list__item")}>
          <span className={cls("check-list__tick")} aria-hidden="true">✓</span>
          <span className={cls("check-list__text")}>{item}</span>
        </li>
      ))}
    </ul>
  );
});
