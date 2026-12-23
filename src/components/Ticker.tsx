import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface TickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Words that scroll past. Text only: links would be repeated and hard to catch. */
  items: ReactNode[];
  /** Goes between items. */
  separator?: ReactNode;
  /** Seconds for the whole list to pass. Defaults to 3.5 for each item. */
  duration?: number;
  /** Stops the movement, for example from your own pause button. Hovering also pauses it. */
  paused?: boolean;
  /** Fixed window in the middle that inverts each word as it passes. */
  window?: boolean;
  /** Black tab above the window. */
  windowLabel?: ReactNode;
  /** White tab below the window. */
  windowNote?: ReactNode;
  /** Slight slope. Let it run past both page edges and clip the page with overflow-x: clip. */
  tilted?: boolean;
}

/** Words that scroll across the page in a loop. With reduced motion they stand still and wrap. */
export const Ticker = forwardRef<HTMLDivElement, TickerProps>(function Ticker({
  items, separator = "+", duration = items.length * 3.5, paused, window: hasWindow, windowLabel, windowNote, tilted, className, style, ...rest
}, ref) {
  const group = (copy: boolean) => (
    <ul className={cls("ticker__group", copy && "ticker__group--copy")} aria-hidden={copy || undefined}>
      {items.map((item, i) => (
        <li key={i} className={cls("ticker__item")}>
          {item}
          <span className={cls("ticker__separator")} aria-hidden="true">{separator}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div
      ref={ref}
      className={cx(cls("ticker", hasWindow && "ticker--window", tilted && "ticker--tilted", paused && "ticker--paused"), className)}
      style={{ "--rui-ticker-duration": `${duration}s`, ...style } as CSSProperties}
      {...rest}
    >
      <div className={cls("ticker__band")}>
        {group(false)}
        {group(true)}
      </div>
      {hasWindow && (
        <>
          <div className={cls("ticker__window")} aria-hidden="true" />
          {windowLabel && <span className={cls("ticker__tab")}>{windowLabel}</span>}
          {windowNote && <span className={cls("ticker__tab", "ticker__tab--below")}>{windowNote}</span>}
        </>
      )}
    </div>
  );
});
