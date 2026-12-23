import { forwardRef, type ElementType, type HTMLAttributes, type MouseEventHandler, type ReactNode, type Ref } from "react";
import { cls, cx } from "../cx.js";

/** Lined list. Put Row components inside. */
export const RowList = forwardRef<HTMLUListElement, HTMLAttributes<HTMLUListElement>>(function RowList({ className, ...rest }, ref) {
  return <ul ref={ref} className={cx(cls("row-list"), className)} {...rest} />;
});

/** Other props, such as id and data-*, go on the link, button or box inside the list item. So does the ref. */
export interface RowProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children" | "onClick"> {
  title: ReactNode;
  description?: ReactNode;
  /** Number or date on the left. */
  lead?: ReactNode;
  /** Small picture after the lead. */
  media?: ReactNode;
  /** Tags beside the title. */
  tags?: ReactNode;
  /** Text on the right. Hidden on phones when the row can be clicked. */
  meta?: ReactNode;
  href?: string;
  /** Opens the href in a new tab. */
  external?: boolean;
  /** Without an href, this makes the row a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Set when a click opens a Dialog. */
  opensDialog?: boolean;
  /** Link component, such as Next.js Link. */
  as?: ElementType;
}

export const Row = forwardRef<HTMLElement, RowProps>(function Row({ title, description, lead, media, tags, meta, href, external, onClick, opensDialog, as: Link = "a", className, ...rest }, ref) {
  const clickable = href !== undefined || !!onClick;
  const classes = cx(cls("row", clickable && "row--clickable"), className);
  const body = (
    <>
      {lead !== undefined && <span className={cls("row__lead")}>{lead}</span>}
      {media && <span className={cls("row__media")}>{media}</span>}
      <span className={cls("row__body")}>
        <span className={cls("row__heading")}>
          <span className={cls("row__title")}>{title}</span>
          {tags}
        </span>
        {description && <span className={cls("row__description")}>{description}</span>}
      </span>
      {meta && <span className={cls("row__meta")}>{meta}</span>}
      {clickable && <span className={cls("row__arrow")} aria-hidden="true">{external ? "↗" : "→"}</span>}
    </>
  );
  return (
    <li className={cls("row-list__item")}>
      {href !== undefined ? (
        <Link ref={ref} className={classes} href={href} onClick={onClick} {...(external && { target: "_blank", rel: "noopener noreferrer" })} {...rest}>{body}</Link>
      ) : onClick ? (
        <button ref={ref as Ref<HTMLButtonElement>} type="button" className={classes} onClick={onClick} aria-haspopup={opensDialog ? "dialog" : undefined} {...rest}>{body}</button>
      ) : (
        <div ref={ref as Ref<HTMLDivElement>} className={classes} {...rest}>{body}</div>
      )}
    </li>
  );
});
