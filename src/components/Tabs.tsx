"use client";

import { forwardRef, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  /** Small text before the label, such as "01". */
  lead?: ReactNode;
  /** Small text or a Tag after the label. */
  meta?: ReactNode;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  items: TabItem[];
  /** Names the tab list for screen readers. */
  label: string;
  orientation?: "horizontal" | "vertical";
  value?: string;
  /** Starting tab when the component keeps its own state. Defaults to the first one. */
  defaultValue?: string;
  onChange?: (id: string) => void;
}

/** Arrow keys, Home and End move between tabs. */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs({ items, label, orientation = "horizontal", value, defaultValue, onChange, className, ...rest }, ref) {
  const uid = useId();
  const list = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue ?? items[0]?.id);
  const wanted = value ?? own;
  // Fall back to the first tab if the selected one is gone.
  const active = items.find((t) => t.id === wanted) ?? items[0];
  if (!active) return null;

  const select = (id: string) => {
    setOwn(id);
    if (id !== active.id) onChange?.(id);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const i = items.indexOf(active);
    const last = items.length - 1;
    const next = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowDown: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      ArrowUp: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[e.key];
    // Left and right stay free in a vertical list, up and down in a horizontal one.
    const crossAxis = orientation === "vertical" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    if (next === undefined || crossAxis.includes(e.key)) return;
    e.preventDefault();
    select(items[next].id);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div ref={ref} className={cx(cls("tabs", `tabs--${orientation}`), className)} {...rest}>
      <div ref={list} role="tablist" aria-label={label} aria-orientation={orientation} className={cls("tabs__list")} onKeyDown={onKeyDown}>
        {items.map((t) => {
          const on = t === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`${uid}tab-${t.id}`}
              aria-selected={on}
              aria-controls={on ? `${uid}panel` : undefined}
              tabIndex={on ? 0 : -1}
              className={cls("tab")}
              onClick={() => select(t.id)}
            >
              {t.lead !== undefined && <span className={cls("tab__lead")}>{t.lead}</span>}
              <span className={cls("tab__label")}>{t.label}</span>
              {t.meta !== undefined && <span className={cls("tab__meta")}>{t.meta}</span>}
            </button>
          );
        })}
      </div>
      <div key={active.id} role="tabpanel" id={`${uid}panel`} aria-labelledby={`${uid}tab-${active.id}`} tabIndex={0} className={cls("tabs__panel")}>
        {active.content}
      </div>
    </div>
  );
});
