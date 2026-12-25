import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface PageHeadProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  /** Small line above the title, such as "Writing" or a date. */
  kicker?: ReactNode;
  /** One or two sentences under the title. */
  lead?: ReactNode;
  /** Smaller, bolder title in a centred column, to go above Prose. */
  article?: boolean;
  /** Heading level of the title. */
  level?: 1 | 2;
}

/** The title at the top of a page or an article. */
export const PageHead = forwardRef<HTMLDivElement, PageHeadProps>(function PageHead({ title, kicker, lead, article, level = 1, className, children, ...rest }, ref) {
  const Heading = `h${level}` as "h1" | "h2";
  return (
    <div ref={ref} className={cx(cls("page-head", article && "page-head--article"), className)} {...rest}>
      {kicker && <div className={cls("page-head__kicker")}>{kicker}</div>}
      <Heading className={cls("page-head__title")}>{title}</Heading>
      {lead && <p className={cls("page-head__lead")}>{lead}</p>}
      {children}
    </div>
  );
});
