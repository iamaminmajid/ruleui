import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode } from "react";
import { cls, cx } from "../cx.js";

/** Lined list. Put Row components inside. */
export function RowList({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cx(cls("row-list"), className)} {...rest} />;
}

export interface RowProps {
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
  className?: string;
}

export function Row({ title, description, lead, media, tags, meta, href, external, onClick, opensDialog, as: Link = "a", className }: RowProps) {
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
        <Link className={classes} href={href} onClick={onClick} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>{body}</Link>
      ) : onClick ? (
        <button type="button" className={classes} onClick={onClick} aria-haspopup={opensDialog ? "dialog" : undefined}>{body}</button>
      ) : (
        <div className={classes}>{body}</div>
      )}
    </li>
  );
}
