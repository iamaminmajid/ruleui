"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { useAnchored } from "../anchored.js";
import { cls, cx } from "../cx.js";
import { useFieldProps } from "../field-context.js";

export interface ComboboxOption {
  value: string;
  label?: string;
  /** Grey text at the right of the row. */
  meta?: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "list"> {
  options: (string | ComboboxOption)[];
  /** The picked option's value. An empty string means nothing is picked. */
  value?: string;
  /** Starting value when the component keeps its own state. */
  defaultValue?: string;
  /** Called with the picked value, or an empty string when the box is emptied. */
  onChange?: (value: string) => void;
  /** Shown when nothing matches. */
  emptyText?: string;
}

const text = (o?: ComboboxOption) => (o ? o.label ?? o.value : "");

/** Type to search a long list, then pick one. Use Select for a short list. className goes on the box. */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  { options, value, defaultValue = "", onChange, name, emptyText = "No match", className, ...rest }, ref,
) {
  const uid = useId();
  const all = options.map((o) => (typeof o === "string" ? { value: o } : o) as ComboboxOption);
  const [own, setOwn] = useState(defaultValue);
  const picked = value ?? own;
  const pickedText = text(all.find((o) => o.value === picked));
  /** What is being typed. null while the box simply shows the picked option. */
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapper = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const panel = useRef<HTMLDivElement>(null);
  const props = useFieldProps(rest);
  const locked = props.disabled || props.readOnly;

  const search = query?.trim().toLowerCase();
  const shown = search ? all.filter((o) => text(o).toLowerCase().includes(search)) : all;
  const usable = shown.flatMap((o, i) => (o.disabled ? [] : [i]));

  useAnchored(wrapper, panel, {}, 6, undefined, 300);
  useEffect(() => {
    const el = panel.current!;
    if (!open) return;
    el.style.width = `${wrapper.current!.offsetWidth}px`;
    el.showPopover();
    return () => { if (el.isConnected) el.hidePopover(); };
  }, [open]);
  useEffect(() => {
    if (open) panel.current!.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, active]);
  useEffect(() => {
    const onReset = (e: Event) => {
      if (e.target !== input.current?.form || e.defaultPrevented) return;
      setOwn(defaultValue);
      setQuery(null);
    };
    document.addEventListener("reset", onReset);
    return () => document.removeEventListener("reset", onReset);
  }, [defaultValue]);

  const show = () => {
    if (locked || open) return;
    setActive(all.findIndex((o) => o.value === picked));
    setOpen(true);
  };
  const pick = (next: string) => {
    setOwn(next);
    if (next !== picked) onChange?.(next);
    setQuery(null);
    setOpen(false);
  };
  const move = (by: 1 | -1) => {
    if (!usable.length) return;
    const at = usable.indexOf(active);
    setActive(usable[at < 0 ? (by > 0 ? 0 : usable.length - 1) : (at + by + usable.length) % usable.length]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    props.onKeyDown?.(e);
    // While composing, for example in Japanese, these keys belong to the keyboard's own menu.
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (open) move(e.key === "ArrowDown" ? 1 : -1);
      else show();
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (shown[active]) pick(shown[active].value);
    } else if (e.key === "Escape" && open) {
      // Closes the list only, not a Dialog around it.
      e.preventDefault();
      setOpen(false);
      setQuery(null);
    }
  };

  return (
    <>
      <div ref={wrapper} className={cls("combobox")}>
        <div className={cx(cls("box"), className)}>
          <input
            autoComplete="off"
            {...props}
            ref={input}
            type="text"
            role="combobox"
            placeholder={props.placeholder || " "}
            aria-expanded={open}
            aria-controls={`${uid}list`}
            aria-autocomplete="list"
            aria-activedescendant={open && shown[active] ? `${uid}${active}` : undefined}
            className={cls("box__control", "box__control--select")}
            value={query ?? pickedText}
            onChange={(e) => {
              const next = e.currentTarget.value;
              const q = next.trim().toLowerCase();
              setQuery(next);
              // Point at the first match, so Enter picks it.
              const matches = q ? all.filter((o) => text(o).toLowerCase().includes(q)) : all;
              setActive(q ? matches.findIndex((o) => !o.disabled) : -1);
              setOpen(true);
            }}
            onClick={(e) => { props.onClick?.(e); show(); }}
            onKeyDown={onKeyDown}
            onBlur={(e) => {
              props.onBlur?.(e);
              // Emptying the box clears the choice. Anything else unfinished goes back to the picked option.
              if (query !== null && query.trim() === "") pick("");
              setQuery(null);
              setOpen(false);
            }}
          />
          <span className={cls("box__arrow")} aria-hidden="true">↓</span>
        </div>
        {name && <input type="hidden" name={name} value={picked} disabled={props.disabled} />}
      </div>
      {/* Pressing the list must not take focus from the input. */}
      <div
        ref={panel}
        popover="manual"
        role="listbox"
        id={`${uid}list`}
        aria-label="Options"
        className={cls("popover", "combobox__panel")}
        onMouseDown={(e) => e.preventDefault()}
      >
        {shown.map((o, i) => (
          <div
            key={o.value}
            id={`${uid}${i}`}
            role="option"
            aria-selected={o.value === picked}
            aria-disabled={o.disabled}
            data-active={i === active}
            className={cls("combobox__option")}
            onMouseMove={() => { if (!o.disabled && i !== active) setActive(i); }}
            onClick={() => { if (!o.disabled) pick(o.value); }}
          >
            <span>{text(o)}</span>
            {o.meta && <span className={cls("combobox__meta")}>{o.meta}</span>}
          </div>
        ))}
        {!shown.length && <p aria-hidden="true" className={cls("combobox__empty")}>{emptyText}</p>}
      </div>
      {/* A list may only hold options, so screen readers get this message from outside it. */}
      <span role="status" className={cls("combobox__status")}>{open && !shown.length ? emptyText : ""}</span>
    </>
  );
});
