import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  code: string;
  /** File name or path shown in a bar above the code. */
  title?: string;
  /** Short text at the right end of the bar. */
  note?: ReactNode;
  /** Tilted, with a hard black shadow. */
  raised?: boolean;
}

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock({ code, title, note, raised, className, ...rest }, ref) {
  return (
    <div ref={ref} className={cx(cls("code", raised && "code--raised"), className)} {...rest}>
      {(title || note) && (
        <div className={cls("code__bar")}>
          <span>{title}</span>
          {note && <span>{note}</span>}
        </div>
      )}
      {/* Focusable, so long lines can be scrolled from the keyboard. */}
      <pre className={cls("code__pre")} tabIndex={0} role="region" aria-label={title ?? "Code"}>
        <code>{code}</code>
      </pre>
    </div>
  );
});
