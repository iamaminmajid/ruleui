import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface HeaderLink {
  label: ReactNode;
  href: string;
  current?: boolean;
  /** Opens in a new tab. */
  external?: boolean;
}

export interface HeaderProps extends HTMLAttributes<HTMLElement> {
  brand: ReactNode;
  brandHref?: string;
  links?: HeaderLink[];
  /** Link component for same-site links, such as Next.js Link. */
  linkAs?: ElementType;
  navLabel?: string;
  /** Shown after the links. */
  children?: ReactNode;
}

export const Header = forwardRef<HTMLElement, HeaderProps>(function Header({ brand, brandHref = "/", links = [], linkAs: Link = "a", navLabel = "Main", children, className, ...rest }, ref) {
  return (
    <header ref={ref} className={cx(cls("header"), className)} {...rest}>
      <Link className={cls("header__brand")} href={brandHref}>{brand}</Link>
      {links.length > 0 && (
        <nav className={cls("header__nav")} aria-label={navLabel}>
          {links.map(({ label, href, current, external }) =>
            external ? (
              <a key={href} className={cls("header__link")} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
            ) : (
              <Link key={href} className={cls("header__link")} href={href} aria-current={current ? "page" : undefined}>{label}</Link>
            ),
          )}
        </nav>
      )}
      {children}
    </header>
  );
});
