import { forwardRef, useId, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  /** Small text before the title, such as "01". */
  lead?: ReactNode;
  /** Small text or a Tag before the plus sign. */
  meta?: ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  items: AccordionItem[];
  /** Opening one section closes the others. */
  single?: boolean;
  /** Makes each title a heading of this level. */
  level?: 2 | 3 | 4;
}

/** Sections that open and close. Uses the browser's own details element, so find-in-page works. */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion({ items, single, level, className, ...rest }, ref) {
  const group = useId();
  const Title = level ? (`h${level}` as "h2" | "h3" | "h4") : "span";
  return (
    <div ref={ref} className={cx(cls("accordion"), className)} {...rest}>
      {items.map((item) => (
        <details key={item.id} className={cls("accordion__item")} name={single ? group : undefined} open={item.defaultOpen}>
          <summary className={cls("accordion__summary")}>
            {item.lead !== undefined && <span className={cls("accordion__lead")}>{item.lead}</span>}
            <Title className={cls("accordion__title")}>{item.title}</Title>
            {item.meta !== undefined && <span className={cls("accordion__meta")}>{item.meta}</span>}
            <span className={cls("accordion__sign")} aria-hidden="true" />
          </summary>
          <div className={cls("accordion__content")}>{item.content}</div>
        </details>
      ))}
    </div>
  );
});
