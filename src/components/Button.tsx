import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ElementType, type Ref } from "react";
import { cls, cx } from "../cx.js";

interface Shared {
  variant?: "solid" | "outline" | "dashed";
}
export type ButtonAsButton = Shared & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined; as?: undefined };
export type ButtonAsLink = Shared & AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  /** Link component, such as Next.js Link. */
  as?: ElementType;
};
export type ButtonProps = ButtonAsButton | ButtonAsLink;

/** A button, or a link that looks like one when it has an href. */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button({ variant = "solid", className, ...rest }, ref) {
  const classes = cx(cls("button", variant !== "solid" && `button--${variant}`), className);
  if (rest.href !== undefined) {
    const { as: Link = "a", ...link } = rest;
    return <Link ref={ref} className={classes} {...link} />;
  }
  const { as: _as, href: _href, ...button } = rest;
  return <button ref={ref as Ref<HTMLButtonElement>} type="button" className={classes} {...button} />;
});
