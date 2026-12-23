import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { Label } from "./Label.js";

export interface SectionHeadProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Shown in brackets before the label, such as "01". */
  index?: string;
  label: string;
  /** Large statement beside the label. Wrap words in <em> to grey them. */
  title?: ReactNode;
  /** Heading level. The title is the heading, or the label when there is no title. */
  level?: 1 | 2 | 3;
  /** Content for the right-hand column. */
  children?: ReactNode;
}

/** "(01) Work" on the left, with a big title, content or both on the right. */
export const SectionHead = forwardRef<HTMLDivElement, SectionHeadProps>(function SectionHead({ index, label, title, level = 2, children, className, ...rest }, ref) {
  const Heading = `h${level}` as "h1" | "h2" | "h3";
  return (
    <div ref={ref} className={cx(cls("section-head"), className)} {...rest}>
      <Label as={title ? "p" : Heading} quiet={!!title} className={cls("section-head__label")}>
        {index ? `(${index}) ${label}` : label}
      </Label>
      <div>
        {title && <Heading className={cls("section-head__title")}>{title}</Heading>}
        {children && <div className={cls("section-head__content")}>{children}</div>}
      </div>
    </div>
  );
});
