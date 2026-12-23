"use client";

import { forwardRef, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export type UnitVariant = "solid" | "hatched" | "outline" | "dashed";

export interface Unit {
  /** Short text inside the square, up to four characters. */
  id: string;
  /** Shown on hover, focus or tap. */
  description?: ReactNode;
  variant?: UnitVariant;
}

export interface UnitGridProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  units: Unit[];
  /** Name of the group. */
  label: string;
  /** Quiet text under the label. */
  note?: ReactNode;
  /** Look of every square that does not set its own. */
  variant?: UnitVariant;
  /** Hides the big count, label and note. The label still names the list for screen readers. */
  hideHead?: boolean;
}

/** One square per item, with the count above. Arrow keys, Home and End move between squares. */
export const UnitGrid = forwardRef<HTMLDivElement, UnitGridProps>(function UnitGrid({ units, label, note, variant = "outline", hideHead, className, ...rest }, ref) {
  const uid = useId();
  const list = useRef<HTMLUListElement>(null);
  const [stop, setStop] = useState(0);
  const [open, setOpen] = useState<number | null>(null);

  // Only squares with a description can be focused, and one of them is in the tab order.
  const live = units.flatMap((u, i) => (u.description === undefined ? [] : [i]));
  const tabStop = live.includes(stop) ? stop : live[0];

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && open !== null) {
      // Closes the hint only, not a Dialog around the grid.
      e.preventDefault();
      e.stopPropagation();
      setOpen(null);
      return;
    }
    const at = live.indexOf(tabStop);
    const last = live.length - 1;
    const next = { ArrowRight: Math.min(at + 1, last), ArrowLeft: Math.max(at - 1, 0), Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    list.current?.querySelectorAll<HTMLElement>("button")[next]?.focus();
  };

  return (
    <div ref={ref} className={cx(cls("unit-grid"), className)} {...rest}>
      {!hideHead && (
        <div className={cls("unit-grid__head")}>
          <span className={cls("unit-grid__count")}>{units.length}</span>
          <span className={cls("unit-grid__text")}>
            <span id={`${uid}label`} className={cls("unit-grid__label")}>{label}</span>
            {note && <span className={cls("unit-grid__note")}>{note}</span>}
          </span>
        </div>
      )}
      <ul ref={list} role="list" className={cls("unit-grid__list")} onKeyDown={onKeyDown} aria-label={hideHead ? label : undefined} aria-labelledby={hideHead ? undefined : `${uid}label`}>
        {units.map((u, i) => {
          const look = cls("unit", `unit--${u.variant ?? variant}`);
          if (u.description === undefined) return <li key={u.id} className={cls("unit-grid__item")}><span className={look}>{u.id}</span></li>;
          return (
            <li key={u.id} className={cls("unit-grid__item")} onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen(null)}>
              <button
                type="button" className={look} tabIndex={i === tabStop ? 0 : -1}
                onFocus={() => { setStop(i); setOpen(i); }} onBlur={() => setOpen(null)} onClick={() => setOpen(i)}
              >
                {u.id}
                <span className={cls("unit__description")}>: {u.description}</span>
              </button>
              {open === i && <Tip><b>{u.id}</b> · {label}<br />{u.description}</Tip>}
            </li>
          );
        })}
      </ul>
    </div>
  );
});

/** Sits above its square, moved sideways when it would leave the window. */
function Tip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.style.marginLeft = "0px";
    const { left, right } = el.getBoundingClientRect();
    const edge = document.documentElement.clientWidth - 8;
    const shift = left < 8 ? 8 - left : right > edge ? edge - right : 0;
    el.style.marginLeft = `${shift}px`;
  }, []);
  // The button already says all of this, so screen readers skip it.
  return <span ref={ref} className={cls("unit-grid__tip")} aria-hidden="true">{children}</span>;
}
