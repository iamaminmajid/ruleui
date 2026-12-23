import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Current page, starting at 1. */
  page: number;
  pageCount: number;
  onChange?: (page: number) => void;
  /** Address of a page. With this, the boxes are links. */
  hrefFor?: (page: number) => string;
  /** Link component, such as Next.js Link. */
  as?: ElementType;
  /** Names the navigation for screen readers. */
  label?: string;
}

/** At most seven slots, so the row keeps its width as the page changes. A null is a gap. */
function slots(page: number, count: number): (number | null)[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= 7) return range(1, count);
  if (page <= 4) return [...range(1, 5), null, count];
  if (page >= count - 3) return [1, null, ...range(count - 4, count)];
  return [1, null, page - 1, page, page + 1, null, count];
}

/** Numbered boxes with previous and next. On phones the numbers become "3 / 12". */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination({ page, pageCount, onChange, hrefFor, as: Link = "a", label = "Pages", className, ...rest }, ref) {
  if (pageCount < 1) return null;
  const current = Math.min(Math.max(1, page), pageCount);

  const box = (target: number, name: string, text: ReactNode) => {
    const on = target === current;
    // Previous and next stay focusable at the ends, so keyboard focus is not lost there.
    const off = target < 1 || target > pageCount;
    const shared = {
      className: cls("pagination__box"),
      "aria-label": name,
      "aria-current": on ? ("page" as const) : undefined,
      "aria-disabled": off || undefined,
    };
    if (hrefFor) {
      if (off) return <a role="link" tabIndex={0} {...shared}>{text}</a>;
      return <Link href={hrefFor(target)} {...shared} {...(onChange && { onClick: () => { if (!on) onChange(target); } })}>{text}</Link>;
    }
    return <button type="button" onClick={() => !off && !on && onChange?.(target)} {...shared}>{text}</button>;
  };

  return (
    <nav ref={ref} aria-label={label} className={cx(cls("pagination"), className)} {...rest}>
      {box(current - 1, "Previous page", "←")}
      <ol role="list" className={cls("pagination__list")}>
        {slots(current, pageCount).map((n, i) => (
          <li key={i}>{n === null ? <span className={cls("pagination__gap")} aria-hidden="true">…</span> : box(n, `Page ${n}`, n)}</li>
        ))}
      </ol>
      <span className={cls("pagination__status")}>{current} / {pageCount}</span>
      {box(current + 1, "Next page", "→")}
    </nav>
  );
});
