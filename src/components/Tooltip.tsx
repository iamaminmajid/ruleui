"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type HTMLAttributes, type ReactNode } from "react";
import { findTrigger, useAnchored, type Placement } from "../anchored.js";
import { cls, cx } from "../cx.js";

/** Other props, such as id and data-*, go on the tooltip itself. */
export interface TooltipProps extends Placement, Omit<HTMLAttributes<HTMLSpanElement>, "children" | "content" | "popover" | "role"> {
  /** Short text. Touch screens do not show it, so keep anything essential on the page. */
  content: ReactNode;
  /** One button, link or other focusable element. An icon button still needs its own aria-label. */
  children: ReactNode;
}

const OPEN_MS = 250;
// Long enough to move the pointer onto the tooltip.
const CLOSE_MS = 150;

/** Shows on hover and keyboard focus. Escape hides it. */
export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  { content, children, side = "top", align = "center", className, id: givenId, ...rest }, ref,
) {
  const uid = useId();
  const id = givenId ?? uid;
  const wrapper = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => tip.current!, []);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useAnchored(wrapper, tip, { side, align }, 8);

  const set = (show: boolean, wait = 0) => {
    clearTimeout(timer.current);
    const run = () => {
      const el = tip.current;
      if (!el || el.matches(":popover-open") === show) return;
      if (show) el.showPopover();
      else el.hidePopover();
    };
    if (wait) timer.current = setTimeout(run, wait);
    else run();
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // No dependency list: the trigger element can change on any render.
  useEffect(() => {
    const trigger = findTrigger(wrapper.current);
    if (!trigger) return;
    const others = (trigger.getAttribute("aria-describedby") ?? "").split(" ").filter((t) => t && t !== id);
    trigger.setAttribute("aria-describedby", [...others, id].join(" "));
  });

  useEffect(() => {
    // Asks the element, not React state, which is a moment late: Escape right after opening must work too.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !tip.current?.matches(":popover-open")) return;
      // Only the tooltip closes, not a dialog around it.
      e.preventDefault();
      tip.current.hidePopover();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, []);

  return (
    <span
      ref={wrapper}
      className={cls("anchor")}
      onPointerEnter={(e) => e.pointerType !== "touch" && set(true, OPEN_MS)}
      onPointerLeave={() => set(false, CLOSE_MS)}
      onPointerDown={(e) => !tip.current?.contains(e.target as Node) && set(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && set(true)}
      onBlur={() => set(false)}
    >
      {children}
      <span {...rest} ref={tip} id={id} popover="manual" role="tooltip" className={cx(cls("tooltip"), className)}>{content}</span>
    </span>
  );
});
