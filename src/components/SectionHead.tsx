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
  /** Small line under the label, such as the dates being read in a Timeline. */
  note?: ReactNode;
  /** Content for the right-hand column. */
  children?: ReactNode;
}

/** "(01) Work" on the left, with a big title, content or both on the right. */
export const SectionHead = forwardRef<HTMLDivElement, SectionHeadProps>(function SectionHead({ index, label, title, level = 2, note, children, className, ...rest }, ref) {
  const Heading = `h${level}` as "h1" | "h2" | "h3";
  return (
    <div ref={ref} className={cx(cls("section-head"), className)} {...rest}>
      <div className={cls("section-head__label")}>
        <Label as={title ? "p" : Heading} quiet={!!title}>
          {index ? `(${index}) ${label}` : label}
        </Label>
        {note && <Label as="p" quiet className={cls("section-head__note")}>{note}</Label>}
      </div>
      <div>
        {title && <Heading className={cls("section-head__title")}>{title}</Heading>}
        {children && <div className={cls("section-head__content")}>{children}</div>}
      </div>
    </div>
  );
});
