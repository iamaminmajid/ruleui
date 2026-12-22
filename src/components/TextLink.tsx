import type { AnchorHTMLAttributes, ElementType } from "react";
import { cls, cx } from "../cx.js";

export interface TextLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Opens in a new tab and adds an arrow. */
  external?: boolean;
  /** Link component, such as Next.js Link. */
  as?: ElementType;
}

export function TextLink({ external, as: Tag = "a", className, children, ...rest }: TextLinkProps) {
  return (
    <Tag className={cx(cls("text-link"), className)} {...(external && { target: "_blank", rel: "noopener noreferrer" })} {...rest}>
      {children}
      {external && <span aria-hidden="true"> ↗</span>}
    </Tag>
  );
}
