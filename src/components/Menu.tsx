"use client";

import { forwardRef, useImperativeHandle, useRef, type ElementType, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { findTrigger, returnFocus, useAnchored, usePopoverTrigger, type Placement } from "../anchored.js";
import { cls, cx } from "../cx.js";

export interface MenuItem {
  id: string;
  label: ReactNode;
  /** Small text at the right, such as a shortcut. */
  meta?: ReactNode;
  onSelect?: () => void;
  /** Makes the item a link. */
  href?: string;
  disabled?: boolean;
}

/** Other props, such as id and data-*, go on the menu itself. */
export interface MenuProps extends Placement, Omit<HTMLAttributes<HTMLDivElement>, "children" | "popover" | "role" | "tabIndex"> {
  /** The button that opens it. Must render a <button>, such as Button without an href. */
  trigger: ReactNode;
  /** Names the menu for screen readers. */
  label: string;
  items: MenuItem[];
  /** Link component for items with an href, such as Next.js Link. */
  linkAs?: ElementType;
}

/** Arrow keys, Home, End and typing a letter move between items. Up and Down also open it from the button. */
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(
  { trigger, label, items, linkAs: Link = "a", side, align, className, onKeyDown, onPointerLeave, ...rest }, ref,
) {
  const wrapper = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panel.current!, []);
  const openAtEnd = useRef(false);
  const rows = () => [...panel.current!.querySelectorAll<HTMLElement>('[role="menuitem"]')];

  const open = useAnchored(wrapper, panel, { side, align }, 10, (now) => {
    if (!now) return returnFocus(wrapper.current);
    // From the keyboard, start on an item. From the mouse, wait for the pointer to pick one.
    const byKeyboard = document.activeElement?.matches(":focus-visible");
    (byKeyboard ? rows().at(openAtEnd.current ? -1 : 0) : panel.current)?.focus({ preventScroll: true });
    openAtEnd.current = false;
  });
  usePopoverTrigger(wrapper, panel, open, "menu");

  const close = () => {
    if (panel.current?.contains(document.activeElement)) findTrigger(wrapper.current)?.focus({ preventScroll: true });
    panel.current?.hidePopover();
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (panel.current?.matches(":popover-open")) return;
    openAtEnd.current = e.key === "ArrowUp";
    panel.current?.showPopover();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    // Focus is back on the button before the browser moves it on.
    if (e.key === "Tab") return close();
    const all = rows();
    const i = all.indexOf(document.activeElement as HTMLElement);
    const last = all.length - 1;
    let next: HTMLElement | undefined;
    if (e.key === "ArrowDown") next = all[i === last ? 0 : i + 1];
    else if (e.key === "ArrowUp") next = all[i <= 0 ? last : i - 1];
    else if (e.key === "Home") next = all[0];
    else if (e.key === "End") next = all[last];
    else if (e.key === " " && all[i] instanceof HTMLAnchorElement) {
      e.preventDefault();
      return all[i].click();
    } else if (e.key.length === 1 && e.key !== " ") {
      next = [...all.slice(i + 1), ...all.slice(0, i + 1)].find((r) => r.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()));
    } else return;
    e.preventDefault();
    next?.focus();
  };

  return (
    <>
      <span ref={wrapper} className={cls("anchor")} onKeyDown={onTriggerKey}>{trigger}</span>
      <div
        ref={panel}
        aria-label={label}
        {...rest}
        popover="auto"
        role="menu"
        tabIndex={-1}
        className={cx(cls("popover", "menu"), className)}
        onKeyDown={onMenuKey}
        onPointerLeave={(e) => { onPointerLeave?.(e); if (open) panel.current?.focus({ preventScroll: true }); }}
      >
        {items.map((item) => {
          const shared = {
            role: "menuitem",
            tabIndex: -1,
            className: cls("menu__item"),
            // One highlighted row, whether it was reached with the pointer or the keys.
            onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
              if (e.currentTarget !== document.activeElement) e.currentTarget.focus({ preventScroll: true });
            },
            onClick: () => {
              if (item.disabled) return;
              // Close first, so a dialog opened by onSelect gives focus back to the button.
              close();
              item.onSelect?.();
            },
            children: (
              <>
                <span className={cls("menu__label")}>{item.label}</span>
                {item.meta !== undefined && <span className={cls("menu__meta")}>{item.meta}</span>}
              </>
            ),
          };
          return item.href !== undefined && !item.disabled
            ? <Link key={item.id} href={item.href} {...shared} />
            : <button key={item.id} type="button" aria-disabled={item.disabled || undefined} {...shared} />;
        })}
      </div>
    </>
  );
});
