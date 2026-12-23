import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface StepItem {
  title: ReactNode;
  description?: ReactNode;
}

export interface StepsProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: StepItem[];
  /** Step in progress, starting at 1. One past the end means all done. Leave it out to describe a process. */
  current?: number;
  /** Horizontal turns vertical by itself when there is no room. */
  orientation?: "horizontal" | "vertical";
  /** Names the list for screen readers. */
  label?: string;
}

/** Numbered stops on a line. */
export const Steps = forwardRef<HTMLDivElement, StepsProps>(function Steps({ items, current, orientation = "horizontal", label, className, ...rest }, ref) {
  return (
    <div ref={ref} className={cx(cls("steps", `steps--${orientation}`), className)} {...rest}>
      <ol role="list" aria-label={label} className={cls("steps__list")}>
        {items.map((item, i) => {
          const n = i + 1;
          const state = current === undefined ? undefined : n < current ? "done" : n === current ? "current" : "next";
          return (
            <li key={i} className={cls("steps__item", state && `steps__item--${state}`)} aria-current={state === "current" ? "step" : undefined}>
              <span className={cls("steps__stop")} aria-hidden="true">{state === "done" ? "✓" : n}</span>
              <div className={cls("steps__body")}>
                <div className={cls("steps__title")}>
                  {item.title}
                  {state === "done" && <span className={cls("steps__state")}> (done)</span>}
                </div>
                {item.description && <div className={cls("steps__description")}>{item.description}</div>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
});
