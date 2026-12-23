"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";
import { setInputValue } from "../set-value.js";
import { Popover } from "./Popover.js";

export interface DatePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "min" | "max"> {
  /** Earliest and latest day, as "2026-12-31". Values use the same form. */
  min?: string;
  max?: string;
  /** Language of the calendar, such as "de". Defaults to the browser's. */
  locale?: string;
  /** 1 is Monday, 7 is Sunday. Defaults to the custom of the locale. */
  weekStart?: number;
  calendarLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
}

// Days are handled in UTC, so clock changes never skip or repeat one.
const DAY = 86_400_000;
const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: string, n: number) => iso(new Date(parse(d).getTime() + n * DAY));
function addMonths(d: string, n: number) {
  const from = parse(d);
  const last = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + n + 1, 0));
  last.setUTCDate(Math.min(from.getUTCDate(), last.getUTCDate()));
  return iso(last);
}
function today() {
  const now = new Date();
  return iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}
function localWeekStart(locale?: string) {
  const l = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
  return (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1;
}

/** The browser's own date field for typing, with a calendar button. className goes on the box. */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  { locale, weekStart, calendarLabel = "Calendar", previousLabel = "Previous month", nextLabel = "Next month", className, ...rest }, ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const props = useFieldProps(rest);
  const [open, setOpen] = useState(false);

  return (
    <div className={cx(cls("box", "box--date"), className)}>
      <input ref={input} className={cls("box__control")} {...props} type="date" />
      <Popover
        label={calendarLabel}
        align="end"
        onOpenChange={setOpen}
        trigger={<button type="button" className={cls("box__step")} aria-label={calendarLabel} disabled={props.disabled || props.readOnly}>▦</button>}
      >
        {(close) => open && (
          <Calendar
            value={input.current!.value} min={props.min} max={props.max} locale={locale} weekStart={weekStart ?? localWeekStart(locale)}
            previousLabel={previousLabel} nextLabel={nextLabel}
            onPick={(day) => { setInputValue(input.current!, day); close(); }}
          />
        )}
      </Popover>
    </div>
  );
});

function Calendar({ value, min, max, locale, weekStart, previousLabel, nextLabel, onPick }: {
  value: string; min?: string; max?: string; locale?: string; weekStart: number; previousLabel: string; nextLabel: string; onPick: (day: string) => void;
}) {
  const clamp = (d: string) => (min && d < min ? min : max && d > max ? max : d);
  const now = today();
  /** The day the arrow keys are on. Its month is the one shown. */
  const [day, setDay] = useState(() => clamp(value || now));
  const grid = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(true);

  // Focus follows the arrow keys, and starts on the day when the calendar opens. Month buttons keep theirs.
  useEffect(() => {
    if (moveFocus.current) grid.current!.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
    moveFocus.current = false;
  }, [day]);

  const format = (d: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(parse(d));
  const first = `${day.slice(0, 7)}-01`;
  const lead = (parse(first).getUTCDay() - (weekStart % 7) + 7) % 7;
  const start = addDays(first, -lead);
  const length = parse(iso(new Date(parse(addMonths(first, 1)).getTime() - DAY))).getUTCDate();
  const weeks = Array.from({ length: Math.ceil((lead + length) / 7) }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const column = weeks.flat().indexOf(day) % 7;
    const moves: Record<string, (() => string) | undefined> = {
      ArrowLeft: () => addDays(day, -1), ArrowRight: () => addDays(day, 1), ArrowUp: () => addDays(day, -7), ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -column), End: () => addDays(day, 6 - column),
      PageUp: () => addMonths(day, e.shiftKey ? -12 : -1), PageDown: () => addMonths(day, e.shiftKey ? 12 : 1),
    };
    const next = moves[e.key]?.();
    if (!next) return;
    e.preventDefault();
    moveFocus.current = clamp(next) !== day;
    setDay(clamp(next));
  };
  const step = (by: number, label: string, arrow: string) => {
    const edge = by < 0 ? addDays(first, -1) : addMonths(first, 1);
    const off = by < 0 ? !!min && edge < min : !!max && edge > max;
    // aria-disabled, so reaching the last month does not drop the focus.
    return <button type="button" className={cls("calendar__step")} aria-label={label} aria-disabled={off} onClick={() => { if (!off) setDay(clamp(addMonths(day, by))); }}>{arrow}</button>;
  };

  return (
    <div className={cls("calendar")}>
      <div className={cls("calendar__head")}>
        {step(-1, previousLabel, "←")}
        <span aria-live="polite" className={cls("calendar__month")}>{format(day, { month: "long", year: "numeric" })}</span>
        {step(1, nextLabel, "→")}
      </div>
      <table ref={grid} role="grid" aria-label={format(day, { month: "long", year: "numeric" })} className={cls("calendar__grid")} onKeyDown={onKeyDown}>
        <thead>
          <tr>{weeks[0].map((d) => <th key={d} scope="col" abbr={format(d, { weekday: "long" })}>{format(d, { weekday: "short" })}</th>)}</tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((d) => d.slice(0, 7) !== day.slice(0, 7) ? <td key={d} /> : (
                <td key={d} role="gridcell" aria-selected={d === value}>
                  <button
                    type="button" tabIndex={d === day ? 0 : -1} disabled={d !== clamp(d)} aria-current={d === now ? "date" : undefined}
                    aria-label={format(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    className={cls("calendar__day")} onClick={() => onPick(d)}
                  >
                    {Number(d.slice(8))}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
