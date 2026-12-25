"use client";

import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface TimelineItem {
  title: ReactNode;
  /** Dates beside the line, such as "2023 – 2025". */
  period: ReactNode;
  id?: string;
  /** Small line under the title, such as a role. */
  meta?: ReactNode;
  description?: ReactNode;
  /** Logo with a clear background. Black until the line reaches it, then in its own colours. */
  media?: ReactNode;
  /** Link under the description, such as a TextLink. */
  link?: ReactNode;
  /** Small text on the right, such as "Side project". */
  status?: ReactNode;
  /** Adds a pulsing dot before the status, for something still going on. */
  current?: boolean;
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: TimelineItem[];
  /** Names the list for screen readers. */
  label?: string;
  /** Heading level of the titles. */
  level?: 2 | 3 | 4;
  /** Gets the position of the item being read, or -1 while the timeline is out of view. Use it to show the dates elsewhere. */
  onActiveChange?: (index: number) => void;
}

/** How far down the window the handle rests, and how slowly it catches up. */
const READ_LINE = 0.28;
const FOLLOW_MS = 220;

/** Jobs or events along a line that fills as the page scrolls. With reduced motion the line follows the scroll without easing. */
export const Timeline = forwardRef<HTMLDivElement, TimelineProps>(function Timeline({ items, label, level = 3, onActiveChange, className, ...rest }, ref) {
  const Title = `h${level}` as "h2" | "h3" | "h4";
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(-1);
  const report = useRef(onActiveChange);
  useEffect(() => { report.current = onActiveChange; });

  useEffect(() => {
    const list = listRef.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, progress = -1, shown = -1;

    const tick = (now: number) => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      // Near the end of the page the reading line moves down, so a timeline at the bottom still fills.
      const left = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY);
      const line = innerHeight * READ_LINE;
      const missing = Math.max(0, rect.bottom - left - line);
      const target = Math.min(1, Math.max(0, (line + missing * Math.max(0, 1 - left / innerHeight) - rect.top) / Math.max(rect.height, 1)));

      if (progress < 0 || reduced.matches) progress = target;
      else {
        progress += (target - progress) * (1 - Math.exp(-(last ? Math.min(32, now - last) : 16) / FOLLOW_MS));
        if (Math.abs(target - progress) < 0.0004) progress = target;
      }
      last = now;
      fillRef.current!.style.transform = `scaleY(${progress})`;
      handleRef.current!.style.transform = `translateY(${progress * 100}%)`;

      const inView = rect.top < innerHeight && rect.bottom > 0;
      const y = rect.top + progress * rect.height;
      const next = inView ? Math.max(0, [...list.children].filter((item) => item.getBoundingClientRect().top <= y).length - 1) : -1;
      if (next !== shown) {
        shown = next;
        setActive(next);
        report.current?.(next);
      }
      if (progress !== target) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => { frame ||= requestAnimationFrame(tick); };

    tick(performance.now());
    const resized = new ResizeObserver(wake);
    resized.observe(list);
    resized.observe(document.documentElement); // Content above can load late and push the list down.
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  const media = items.some((item) => item.media);
  return (
    <div ref={ref} className={cx(cls("timeline", media && "timeline--media", active >= 0 && "timeline--live"), className)} {...rest}>
      <div className={cls("timeline__board")}>
        <div className={cls("timeline__line")} aria-hidden="true">
          <span ref={fillRef} className={cls("timeline__fill")} />
          <span ref={handleRef} className={cls("timeline__travel")}><span className={cls("timeline__handle")} /></span>
        </div>
        <ol ref={listRef} className={cls("timeline__list")} aria-label={label}>
          {items.map((item, i) => (
            <li key={item.id ?? i} id={item.id} className={cls("timeline__item", i <= active && "timeline__item--reached")} aria-current={item.current || undefined}>
              <div className={cls("timeline__period")}>{item.period}</div>
              <div className={cls("timeline__row")}>
                {item.media && <div className={cls("timeline__media")}>{item.media}</div>}
                <div className={cls("timeline__body")}>
                  <Title className={cls("timeline__title")}>{item.title}</Title>
                  {item.meta && <div className={cls("timeline__meta")}>{item.meta}</div>}
                  {item.description && <div className={cls("timeline__description")}>{item.description}</div>}
                  {item.link && <div className={cls("timeline__link")}>{item.link}</div>}
                </div>
                {item.status && (
                  <div className={cls("timeline__status", item.current && "timeline__status--current")}>
                    {item.current && <span className={cls("timeline__dot")} aria-hidden="true" />}
                    {item.status}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
});
