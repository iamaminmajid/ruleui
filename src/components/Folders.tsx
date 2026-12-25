import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface FoldersProps extends HTMLAttributes<HTMLElement> {
  /** Names the navigation for screen readers. */
  label: string;
}

/** Row of folder links that wraps. Put Folder components inside. */
export const Folders = forwardRef<HTMLElement, FoldersProps>(function Folders({ label, className, children, ...rest }, ref) {
  return (
    <nav ref={ref} className={cx(cls("folders"), className)} aria-label={label} {...rest}>
      <ul className={cls("folders__list")}>{children}</ul>
    </nav>
  );
});

/** Other props, such as id and data-*, go on the link inside the list item. So does the ref. */
export interface FolderProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  label: ReactNode;
  /** Without an href the folder is greyed and can't be opened, for something still to come. */
  href?: string;
  /** Opens the href in a new tab. */
  external?: boolean;
  /** Link component, such as Next.js Link. */
  as?: ElementType;
}

export const Folder = forwardRef<HTMLElement, FolderProps>(function Folder({ label, href, external, as: Link = "a", className, ...rest }, ref) {
  const Tag: ElementType = href === undefined ? "a" : Link;
  const link = href === undefined ? { role: "link", "aria-disabled": true } : { href, ...(external && { target: "_blank", rel: "noopener noreferrer" }) };
  return (
    <li className={cls("folders__item")}>
      <Tag ref={ref} className={cx(cls("folder", href === undefined && "folder--disabled"), className)} {...link} {...rest}>
        <svg className={cls("folder__icon")} viewBox="0 0 128 102" aria-hidden="true">
          <path className={cls("folder__back")} d="M8.2 17.8C8.2 11.6 12.8 7.6 19.2 7.6H36.8C43.4 7.6 47.2 10.2 50.8 16.4C54.6 23 59.2 25.6 67.2 25.6H116.6C122.4 25.6 126.4 29.6 126.4 35.4V86.8C126.4 93.4 121.6 98 115 98H13C6.4 98 1.6 93.4 1.6 86.8V27.6C1.6 22.2 4.6 17.8 8.2 17.8Z" />
          <path className={cls("folder__front")} d="M1.6 35.6C1.6 31.6 5.2 28.8 9.8 28.8H118.2C122.8 28.8 126.4 31.6 126.4 35.6V86.8C126.4 93.4 121.6 98 115 98H13C6.4 98 1.6 93.4 1.6 86.8V35.6Z" />
          <path className={cls("folder__lip")} d="M9.8 28.8H118.2C122.8 28.8 126.4 31.6 126.4 35.6V37.4C124.8 34.8 121.6 33.4 117.6 33.4H10.4C6.4 33.4 3.2 34.8 1.6 37.4V35.6C1.6 31.6 5.2 28.8 9.8 28.8Z" />
        </svg>
        <span className={cls("folder__label")}>{label}</span>
      </Tag>
    </li>
  );
});
